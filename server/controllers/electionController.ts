import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { electionSchema } from '../utils/validation.js';

// 1. Get all elections (Admin view)
export const getAllElections = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const [elections] = await pool.query<RowDataPacket[]>('SELECT * FROM election ORDER BY start_time DESC');
        res.json(elections);
    } catch (error) {
        console.error("Error fetching elections", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 2. Create election
export const createElection = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const validatedData = electionSchema.parse(req.body);
        
        // Convert ISO strings back to MySQL compatible datetime strings
        const startTimeStr = new Date(validatedData.start_time).toISOString().slice(0, 19).replace('T', ' ');
        const endTimeStr = new Date(validatedData.end_time).toISOString().slice(0, 19).replace('T', ' ');

        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO election (title, description, start_time, end_time, election_type, created_by) VALUES (?, ?, ?, ?, ?, ?)',
            [
                validatedData.title, 
                validatedData.description || null, 
                startTimeStr, 
                endTimeStr, 
                validatedData.election_type || 'GENERAL',
                req.user?.id || null 
            ]
        );

        res.status(201).json({ message: "Election created successfully", electionId: result.insertId });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Create election error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 3. Edit election
export const updateElection = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const electionId = req.params.id;
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const validatedData = electionSchema.parse(req.body);
        
        const startTimeStr = new Date(validatedData.start_time).toISOString().slice(0, 19).replace('T', ' ');
        const endTimeStr = new Date(validatedData.end_time).toISOString().slice(0, 19).replace('T', ' ');

        const [result] = await pool.query<ResultSetHeader>(
            'UPDATE election SET title = ?, description = ?, start_time = ?, end_time = ?, election_type = ? WHERE election_id = ?',
            [
                validatedData.title, 
                validatedData.description || null, 
                startTimeStr, 
                endTimeStr, 
                validatedData.election_type || 'GENERAL',
                electionId
            ]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ error: "Election not found" });
            return;
        }

        res.json({ message: "Election updated successfully" });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Update election error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 4. Delete election
export const deleteElection = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const electionId = req.params.id;
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const [result] = await pool.query<ResultSetHeader>(
            'DELETE FROM election WHERE election_id = ?',
            [electionId]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ error: "Election not found" });
            return;
        }

        res.json({ message: "Election deleted successfully" });
    } catch (error) {
        console.error("Delete election error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 5 & 6. Activate/Close Election (Update status)
export const updateElectionStatus = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const electionId = req.params.id;
    const { status } = req.body; // Expecting 'ACTIVE', 'COMPLETED', etc.
    
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    if (!['UPCOMING', 'ACTIVE', 'COMPLETED'].includes(status)) {
        res.status(400).json({ error: "Invalid status value" });
        return;
    }

    try {
        const [elections] = await pool.query<RowDataPacket[]>('SELECT title FROM election WHERE election_id = ?', [electionId]);
        if (elections.length === 0) {
            res.status(404).json({ error: "Election not found" });
            return;
        }

        const [result] = await pool.query<ResultSetHeader>(
            'UPDATE election SET status = ? WHERE election_id = ?',
            [status, electionId]
        );

        if (status === 'ACTIVE') {
            await pool.query(
                "INSERT INTO notification (user_type, user_id, title, message) SELECT 'VOTER', voter_id, ?, ? FROM voter",
                ['Election Started', `The election "${elections[0].title}" is now active. Cast your vote!`]
            );
        } else if (status === 'COMPLETED') {
            await pool.query(
                "INSERT INTO notification (user_type, user_id, title, message) SELECT 'VOTER', voter_id, ?, ? FROM voter",
                ['Election Results Published', `The election "${elections[0].title}" has concluded. View the final results now.`]
            );
        }

        res.json({ message: `Election status updated to ${status}` });
    } catch (error) {
        console.error("Update election status error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
