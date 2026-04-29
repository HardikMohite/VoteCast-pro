import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket } from 'mysql2/promise';

export const getProfile = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const voterId = req.user?.id;
    if (!pool) return;
    try {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT first_name, last_name, email, national_id_number, is_verified, created_at FROM voter WHERE voter_id = ?', [voterId]);
        if (rows.length === 0) {
            res.status(404).json({ error: "Voter not found" });
            return;
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
};
