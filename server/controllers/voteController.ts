import { Request, Response } from 'express';
import { getPool } from '../config/db.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { z } from 'zod';
import crypto from 'crypto';

export const voteSchema = z.object({
  election_id: z.number().int().positive(),
  candidate_id: z.number().int().positive(),
});

// 1. Get Active Elections for Voter
export const getActiveElections = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const voterId = req.user?.id;
    if (!pool) {
         res.status(503).json({ error: "Service Unavailable" });
         return;
    }

    try {
        const query = `
            SELECT e.*, 
                   (SELECT COUNT(*) FROM vote v WHERE v.election_id = e.election_id AND v.voter_id = ?) as has_voted
            FROM election e
            WHERE e.status = 'ACTIVE'
            ORDER BY e.end_time ASC
        `;
        const [rows] = await pool.query<RowDataPacket[]>(query, [voterId]);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching active elections:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 2. Get Candidates for an Election
export const getElectionCandidates = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const electionId = req.params.id;
    if (!pool) {
         res.status(503).json({ error: "Service Unavailable" });
         return;
    }

    try {
        const query = `SELECT * FROM candidate WHERE election_id = ? ORDER BY full_name ASC`;
        const [rows] = await pool.query<RowDataPacket[]>(query, [electionId]);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching candidates:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 3. Submit a Vote
export const submitVote = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const voterId = req.user?.id;
    const ipAddress = req.ip;

    if (!pool) {
         res.status(503).json({ error: "Service Unavailable" });
         return;
    }

    try {
        const validatedData = voteSchema.parse(req.body);

        // Check verification first
        const [voters] = await pool.query<RowDataPacket[]>('SELECT is_verified FROM voter WHERE voter_id = ?', [voterId]);
        if (voters.length === 0 || voters[0].is_verified === 0) {
            res.status(403).json({ error: "Your identity is not verified. Please upload ID proof." });
            return;
        }
        
        // Prevent multiple identical votes from same IP within a short timeframe as an anti-spam proxy
        const [recentVotes] = await pool.query<RowDataPacket[]>(
            `SELECT COUNT(*) as count FROM vote WHERE ip_address = ? AND created_at > (NOW() - INTERVAL 1 MINUTE)`,
            [ipAddress]
        );
        if (recentVotes[0].count > 5) {
             res.status(429).json({ error: "Too many votes from this IP. To prevent system load, please try again in a minute." });
             return;
        }

        // Check if election is active
        const [elections] = await pool.query<RowDataPacket[]>('SELECT title, status FROM election WHERE election_id = ?', [validatedData.election_id]);
        if (elections.length === 0 || elections[0].status !== 'ACTIVE') {
            res.status(400).json({ error: "Election is not active or does not exist" });
            return;
        }

        const electionTitle = elections[0].title;

        // Generate a secure voting token
        const votingToken = crypto.randomBytes(32).toString('hex');

        // Insert vote
        const [result] = await pool.query<ResultSetHeader>(
            'INSERT INTO vote (voter_id, election_id, candidate_id, voting_token, ip_address) VALUES (?, ?, ?, ?, ?)',
            [voterId, validatedData.election_id, validatedData.candidate_id, votingToken, ipAddress]
        );

        // Insert notification
        await pool.query(
            'INSERT INTO notification (user_type, user_id, title, message) VALUES (?, ?, ?, ?)',
            ['VOTER', voterId, 'Vote Cast Successfully', `Your vote in "${electionTitle}" has been securely recorded.`]
        );

        res.status(201).json({ message: "Vote cast successfully", votingToken });
    } catch (error: any) {
        if (error.name === 'ZodError') {
             res.status(400).json({ error: "Validation failed", details: error.errors });
             return;
        }
        if (error.code === 'ER_DUP_ENTRY' || error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
             // Unique constraint violation on (voter_id, election_id)
             res.status(409).json({ error: "You have already voted in this election" });
             return;
        }
        console.error("Submit vote error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// 4. Get Elections for Results
export const getElectionsForResults = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    if (!pool) {
         res.status(503).json({ error: "Service Unavailable" });
         return;
    }

    try {
        // Return ACTIVE and COMPLETED elections
        const query = `
            SELECT * FROM election 
            WHERE status IN ('ACTIVE', 'COMPLETED')
            ORDER BY end_time DESC
        `;
        const [rows] = await pool.query<RowDataPacket[]>(query);
        res.json(rows);
    } catch (error) {
        console.error("Error fetching elections for results:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

// 5. Get Election Results
export const getElectionResults = async (req: Request, res: Response): Promise<void> => {
    const pool = getPool();
    const electionId = req.params.id;

    if (!pool) {
         res.status(503).json({ error: "Service Unavailable" });
         return;
    }

    try {
        // Get election details
        const [elections] = await pool.query<RowDataPacket[]>('SELECT * FROM election WHERE election_id = ?', [electionId]);
        if (elections.length === 0) {
            res.status(404).json({ error: "Election not found" });
            return;
        }
        const election = elections[0];

        // Get candidates and aggregate votes
        const query = `
            SELECT 
                c.candidate_id, 
                c.full_name, 
                c.party_name,
                c.symbol_url,
                COUNT(v.vote_id) as vote_count
            FROM candidate c
            LEFT JOIN vote v ON c.candidate_id = v.candidate_id
            WHERE c.election_id = ?
            GROUP BY c.candidate_id
            ORDER BY vote_count DESC
        `;
        
        const [results] = await pool.query<RowDataPacket[]>(query, [electionId]);

        // Calculate total votes
        const totalVotes = results.reduce((sum, row) => sum + Number(row.vote_count), 0);

        // Map results to add percentage
        const candidatesWithStats = results.map(row => ({
            ...row,
            percentage: totalVotes > 0 ? ((Number(row.vote_count) / totalVotes) * 100).toFixed(1) : "0.0"
        }));

        res.json({
            election: {
                title: election.title,
                status: election.status,
                start_time: election.start_time,
                end_time: election.end_time,
            },
            total_votes: totalVotes,
            results: candidatesWithStats,
            winner: (election.status === 'COMPLETED' || election.status === 'ACTIVE') && totalVotes > 0 ? candidatesWithStats[0] : null
        });

    } catch (error) {
        console.error("Error fetching election results:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

