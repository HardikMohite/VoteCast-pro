import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  id: number;
  role: 'ADMIN' | 'VOTER';
}

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
    let token = req.cookies?.token;
    
    // Fallback to Bearer token string if cookie is not present (e.g. some client setups)
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];
    }
    
    // CSRF Protection Check: For non-GET requests in production, require custom header
    if (req.method !== 'GET' && process.env.NODE_ENV === 'production') {
        const csrfHeader = req.headers['x-csrf-token'];
        // We can just assert that standard custom header is present (simple CSRF mitigation)
        if (!csrfHeader || csrfHeader !== 'strict') {
             res.status(403).json({ error: "CSRF token validation failed" });
             return;
        }
    }

    if (!token) {
        res.status(401).json({ error: "Unauthorized access, missing token" });
        return;
    }

    try {
        const secret = process.env.JWT_SECRET || 'your_super_secret_jwt_key';
        const decoded = jwt.verify(token, secret) as AuthUser;
        req.user = decoded;
        next();
    } catch (error) {
        // Token verification failed (possibly expired). Let's check for refresh token
        res.status(401).json({ error: "Invalid or expired token. Please refresh." });
    }
};

export const requireRole = (role: 'ADMIN' | 'VOTER') => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
             res.status(401).json({ error: "Not authenticated" });
             return;
        }
        if (req.user.role !== role) {
             res.status(403).json({ error: "Forbidden: insufficient permissions" });
             return;
        }
        next();
    };
};

