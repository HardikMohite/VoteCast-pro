import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

// 1. Get my notifications
export const getMyNotifications = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const userId = req.user?.id;
    const role = req.user?.role;
    if (!pool) return;

    try {
        const [rows] = await pool.query<RowDataPacket[]>(
            'SELECT * FROM notification WHERE user_type = ? AND user_id = ? ORDER BY created_at DESC LIMIT 50',
            [role, userId]
        );
        res.json(rows);
    } catch (error) {
        console.error("Error fetching notifications", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 2. Mark notification as read
export const markNotificationRead = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const userId = req.user?.id;
    const notificationId = req.params.id;
    if (!pool) return;

    try {
        await pool.query(
            'UPDATE notification SET is_read = TRUE WHERE notification_id = ? AND user_id = ?',
            [notificationId, userId]
        );
        res.json({ message: "Notification marked as read" });
    } catch (error) {
        console.error("Error marking notification read", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 3. Mark all as read
export const markAllNotificationsRead = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const userId = req.user?.id;
    if (!pool) return;

    try {
        await pool.query(
            'UPDATE notification SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
            [userId]
        );
        res.json({ message: "All notifications marked as read" });
    } catch (error) {
        console.error("Error marking all notifications read", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
