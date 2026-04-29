import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket } from 'mysql2/promise';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) return;
    try {
        const [voters] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM voter');
        const [votes] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM vote');
        const [elections] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM election');
        const [candidates] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM candidate');
        res.json({
            totalVoters: voters[0].count,
            totalVotes: votes[0].count,
            totalElections: elections[0].count,
            totalCandidates: candidates[0].count
        });
    } catch (e) {
        res.status(500).json({ error: "Server error" });
    }
};

export const getVoters = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) return;
    try {
        const [voters] = await pool.query<RowDataPacket[]>('SELECT voter_id, first_name, last_name, email, national_id_number, is_verified, created_at FROM voter ORDER BY created_at DESC');
        res.json(voters);
    } catch (e) {
        res.status(500).json({ error: "Server error" });
    }
};

export const getVotes = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) return;
    try {
        const [votes] = await pool.query<RowDataPacket[]>(`
            SELECT v.vote_id, v.created_at, v.ip_address,
                   e.title as election_title, 
                   c.full_name as candidate_name
            FROM vote v
            JOIN election e ON v.election_id = e.election_id
            JOIN candidate c ON v.candidate_id = c.candidate_id
            ORDER BY v.created_at DESC
            LIMIT 100
        `);
        res.json(votes);
    } catch (e) {
        res.status(500).json({ error: "Server error" });
    }
};

export const getAuthLogs = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) return;
    try {
        const [logs] = await pool.query<RowDataPacket[]>('SELECT log_id, user_type, user_id, action, ip_address, user_agent, is_success, created_at FROM authentication_log ORDER BY created_at DESC LIMIT 100');
        res.json(logs);
    } catch (e) {
        res.status(500).json({ error: "Server error" });
    }
};
