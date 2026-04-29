import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

// --- VOTER VERIFICATION APIs ---

// 1. Get current verification status
export const getMyVerification = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const voterId = req.user?.id;
    if (!pool) return;

    try {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT is_verified FROM voter WHERE voter_id = ?', [voterId]);
        if (rows.length === 0) {
            res.status(404).json({ error: "Voter not found" });
            return;
        }

        const [verifications] = await pool.query<RowDataPacket[]>(
            'SELECT * FROM verification WHERE voter_id = ? ORDER BY created_at DESC LIMIT 1', 
            [voterId]
        );

        res.json({
            is_verified: !!rows[0].is_verified,
            latest_verification: verifications.length > 0 ? verifications[0] : null
        });
    } catch (error) {
        console.error("Error fetching verification status", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 2. Submit new verification document
export const submitVerification = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const voterId = req.user?.id;
    const { document_type, document_url } = req.body;
    if (!pool) return;

    if (!['ID_CARD', 'PASSPORT', 'DRIVING_LICENSE'].includes(document_type)) {
        res.status(400).json({ error: "Invalid document type" });
        return;
    }

    try {
        await pool.query(
            'INSERT INTO verification (voter_id, document_type, document_url, status) VALUES (?, ?, ?, "PENDING")',
            [voterId, document_type, document_url]
        );

        res.status(201).json({ message: "Verification document submitted successfully." });
    } catch (error) {
        console.error("Error submitting verification", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// --- ADMIN VERIFICATION APIs ---

// 3. Get all pending verifications
export const getPendingVerifications = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) return;

    try {
        const [rows] = await pool.query<RowDataPacket[]>(`
            SELECT v.verification_id, v.voter_id, v.document_type, v.document_url, v.status, v.created_at,
                   vt.first_name, vt.last_name, vt.email, vt.national_id_number
            FROM verification v
            JOIN voter vt ON v.voter_id = vt.voter_id
            WHERE v.status = 'PENDING'
            ORDER BY v.created_at ASC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching pending verifications", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 4. Approve/Reject Verification
export const updateVerificationStatus = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const adminId = req.user?.id;
    const verificationId = req.params.id;
    const { status } = req.body; // 'APPROVED' or 'REJECTED'
    
    if (!pool) return;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
        res.status(400).json({ error: "Invalid status" });
        return;
    }

    try {
        const [verifications] = await pool.query<RowDataPacket[]>('SELECT voter_id FROM verification WHERE verification_id = ?', [verificationId]);
        if (verifications.length === 0) {
            res.status(404).json({ error: "Verification not found" });
            return;
        }

        const voterId = verifications[0].voter_id;

        await pool.query(
            'UPDATE verification SET status = ?, verified_by = ? WHERE verification_id = ?',
            [status, adminId, verificationId]
        );

        if (status === 'APPROVED') {
            await pool.query('UPDATE voter SET is_verified = TRUE WHERE voter_id = ?', [voterId]);
            await pool.query(
                "INSERT INTO notification (user_type, user_id, title, message) VALUES ('VOTER', ?, 'Identity Verified', 'Your identity has been verified. You can now cast your votes.')",
                [voterId]
            );
        } else {
            await pool.query(
                "INSERT INTO notification (user_type, user_id, title, message) VALUES ('VOTER', ?, 'Verification Rejected', 'Your identity verification was rejected. Please re-submit a clear document.')",
                [voterId]
            );
        }

        res.json({ message: `Verification ${status}` });
    } catch (error) {
        console.error("Error updating verification status", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
