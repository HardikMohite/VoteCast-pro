import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { getPool } from '../config/db.js';
import { generateToken, generateRefreshToken, setAuthCookies, clearAuthCookies } from '../utils/jwt.js';
import { voterRegistrationSchema, loginSchema } from '../utils/validation.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

type AuthRole = 'ADMIN' | 'VOTER';
type AuthAction = 'LOGIN' | 'LOGOUT';

const logAuth = async (
    pool: any, 
    userType: AuthRole, 
    userId: number, 
    action: AuthAction,
    ipAddress: string, 
    userAgent: string, 
    isSuccess: boolean
) => {
    try {
        await pool.query(
            'INSERT INTO authentication_log (user_type, user_id, action, ip_address, user_agent, is_success) VALUES (?, ?, ?, ?, ?, ?)',
            [userType, userId, action, ipAddress, userAgent, isSuccess]
        );
    } catch (error) {
        console.error("Failed to log auth event", error);
    }
};

export const registerVoter = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const validatedData = voterRegistrationSchema.parse(req.body);
        
        // Check if user exists (email or national ID)
        const [existing] = await pool.query<RowDataPacket[]>(
            'SELECT voter_id FROM voter WHERE email = ? OR national_id_number = ?',
            [validatedData.email, validatedData.nationalIdNumber]
        );

        if (existing.length > 0) {
            res.status(409).json({ error: "Voter with this email or National ID already exists" });
            return;
        }

        const passwordHash = await bcrypt.hash(validatedData.password, 10);

        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO voter (national_id_number, first_name, last_name, email, password_hash) VALUES (?, ?, ?, ?, ?)',
            [validatedData.nationalIdNumber, validatedData.firstName, validatedData.lastName, validatedData.email, passwordHash]
        );

        res.status(201).json({ message: "Voter registered successfully", voterId: result.insertId });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Registration error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const loginVoter = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const { email, password } = loginSchema.parse(req.body);
        const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';

        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM voter WHERE email = ?', [email]);
        
        if (rows.length === 0) {
            // Can't reliably log user_id if they don't exist in DB, skip log
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }

        const voter = rows[0];
        const isMatch = await bcrypt.compare(password, voter.password_hash);

        if (!isMatch) {
            await logAuth(pool, 'VOTER', voter.voter_id, 'LOGIN', ipAddress, userAgent, false);
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }

        await logAuth(pool, 'VOTER', voter.voter_id, 'LOGIN', ipAddress, userAgent, true);
        const reqPayload = { id: voter.voter_id, role: 'VOTER' as const };
        const token = generateToken(reqPayload);
        const refreshToken = generateRefreshToken(reqPayload);

        setAuthCookies(res, token, refreshToken);

        res.json({
             message: "Login successful", 
             user: { id: voter.voter_id, email: voter.email, firstName: voter.first_name, role: 'VOTER' }
        });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Login error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const loginAdmin = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const { email, password } = loginSchema.parse(req.body);
        const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
        const userAgent = req.headers['user-agent'] || 'unknown';

        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM admin WHERE email = ?', [email]);
        
        if (rows.length === 0) {
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }

        const admin = rows[0];
        const isMatch = await bcrypt.compare(password, admin.password_hash);

        if (!isMatch) {
            await logAuth(pool, 'ADMIN', admin.admin_id, 'LOGIN', ipAddress, userAgent, false);
            res.status(401).json({ error: "Invalid credentials" });
            return;
        }

        await logAuth(pool, 'ADMIN', admin.admin_id, 'LOGIN', ipAddress, userAgent, true);
        const reqPayload = { id: admin.admin_id, role: 'ADMIN' as const };
        const token = generateToken(reqPayload);
        const refreshToken = generateRefreshToken(reqPayload);

        setAuthCookies(res, token, refreshToken);

        res.json({
             message: "Admin login successful", 
             user: { id: admin.admin_id, email: admin.email, username: admin.username, role: 'ADMIN' }
        });
    } catch (error: any) {
         if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Admin login error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
     if (req.user) {
         const pool = getPool();
         const ipAddress = req.ip || req.socket.remoteAddress || 'unknown';
         const userAgent = req.headers['user-agent'] || 'unknown';
         if (pool) {
            try {
                await logAuth(pool, req.user.role, req.user.id, 'LOGOUT', ipAddress, userAgent, true);
            } catch (e) {
                console.error("Failed to log logout", e);
            }
         }
     }
     
     clearAuthCookies(res);
     res.json({ message: "Logged out successfully." });
}

import jwt from 'jsonwebtoken';

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
    const refreshTokenMsg = req.cookies?.refreshToken;

    if (!refreshTokenMsg) {
        res.status(401).json({ error: "Refresh token missing" });
        return;
    }

    try {
        const secret = process.env.JWT_SECRET || 'your_super_secret_jwt_key';
        const decoded = jwt.verify(refreshTokenMsg, secret) as { id: number, role: AuthRole };
        
        const reqPayload = { id: decoded.id, role: decoded.role };
        const newToken = generateToken(reqPayload);
        const newRefreshToken = generateRefreshToken(reqPayload);

        setAuthCookies(res, newToken, newRefreshToken);
        
        res.json({ message: "Token refreshed successfully" });
    } catch (error) {
        clearAuthCookies(res);
        res.status(403).json({ error: "Invalid or expired refresh token" });
    }
};
