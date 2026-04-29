import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { candidateSchema } from '../utils/validation.js';

// 1. Get all candidates (Can filter by election_id)
export const getCandidates = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const electionId = req.query.election_id as string;
    
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        let query = 'SELECT * FROM candidate';
        const queryParams: any[] = [];
        
        if (electionId) {
            query += ' WHERE election_id = ?';
            queryParams.push(electionId);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const [candidates] = await pool.query<RowDataPacket[]>(query, queryParams);
        res.json(candidates);
    } catch (error) {
        console.error("Error fetching candidates", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 2. Create candidate
export const createCandidate = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const validatedData = candidateSchema.parse(req.body);

        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO candidate (election_id, full_name, party_name, age, gender, symbol_url, bio) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
                validatedData.election_id,
                validatedData.full_name,
                validatedData.party_name || null,
                validatedData.age || null,
                validatedData.gender || null,
                validatedData.symbol_url || null,
                validatedData.bio || null
            ]
        );

        res.status(201).json({ message: "Candidate created successfully", candidateId: result.insertId });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Create candidate error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 3. Edit candidate
export const updateCandidate = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const candidateId = req.params.id;
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const validatedData = candidateSchema.parse(req.body);

        const [result] = await pool.query<ResultSetHeader>(
            'UPDATE candidate SET election_id = ?, full_name = ?, party_name = ?, age = ?, gender = ?, symbol_url = ?, bio = ? WHERE candidate_id = ?',
            [
                validatedData.election_id,
                validatedData.full_name,
                validatedData.party_name || null,
                validatedData.age || null,
                validatedData.gender || null,
                validatedData.symbol_url || null,
                validatedData.bio || null,
                candidateId
            ]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ error: "Candidate not found" });
            return;
        }

        res.json({ message: "Candidate updated successfully" });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        console.error("Update candidate error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 4. Delete candidate
export const deleteCandidate = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const candidateId = req.params.id;
    if (!pool) {
        res.status(503).json({ error: "Database not configured" });
        return;
    }

    try {
        const [result] = await pool.query<ResultSetHeader>(
            'DELETE FROM candidate WHERE candidate_id = ?',
            [candidateId]
        );

        if (result.affectedRows === 0) {
            res.status(404).json({ error: "Candidate not found" });
            return;
        }

        res.json({ message: "Candidate deleted successfully" });
    } catch (error) {
        console.error("Delete candidate error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
