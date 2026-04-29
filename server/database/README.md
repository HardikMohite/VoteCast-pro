# Online Voting System - Database Architecture

This document explains the Entity-Relationship (ER) structure and indexing strategies used for the VoteCast Pro MySQL database schema.

## Entity-Relationship Explanation

1. **`admin` & `voter`**: 
   These are the two main acting entities in the system. Admins manage elections and verify voters, whereas voters vote. We keep them separate to maintain clear boundaries between system managers and participants.

2. **`election`**:
   The core entity organizing a voting event. 
   - **1-to-Many with `admin`**: An `election` is created by one admin (`created_by`).
   - Tracks time-bounds and active status ('UPCOMING', 'ACTIVE', 'COMPLETED').

3. **`candidate`**:
   - **1-to-Many with `election`**: Candidates belong strictly to one election. If a person runs in multiple elections, they have a separate record in `candidate` for each to isolate their bio and party affiliation specifically to that context.

4. **`vote` (The Ledger)**:
   - Contains exactly one row per cast vote.
   - **Foreign Keys**: Links `voter_id`, `election_id`, and `candidate_id`.
   - **Constraint**: `UNIQUE(voter_id, election_id)` enforces that a voter can only vote once per election. This is a critical security guarantee.
   - **Anonymization**: Includes a `voting_token` (could be used for vote receipts or zero-knowledge verifications) instead of just relying on the direct DB row, giving an extra traceability layer that can be decoupled if anonymous voting is required in the future.

5. **`result` (The Aggregation Cache)**:
   - Tracks the running total of votes per candidate per election.
   - Separate from the `vote` ledger to ensure fast read times for election dashboards without running heavy `COUNT()` queries over millions of rows on every page load.
   - **Constraint**: `UNIQUE(election_id, candidate_id)`.

6. **`verification`**:
   - Handles the KYC (Know Your Customer) process for voters.
   - **1-to-Many with `voter`**: A voter might have multiple verification attempts (e.g. if one gets rejected).
   - Links to `admin` who performed the manual approval/rejection.

7. **`authentication_log` & `notification`**:
   - System auxiliary tables using a polymorphic association approach via `user_type` ('ADMIN', 'VOTER') and `user_id` instead of hard foreign keys (since they can refer to either `voter` or `admin`).

## Indexing Strategy

To ensure production-level performance, the following indexes have been applied in `schema.sql`:

1. **Authentication Lookups**:
   - `idx_voter_email` & `idx_voter_national_id`: Rapid lookups during login and registration to ensure uniqueness.
   
2. **Dashboard & Date Queries**:
   - `idx_election_status`: Allows quick filtering on ACTIVE elections for the voter dashboards.
   - `idx_election_dates`: Fast calculation for cron-jobs to automatically mark UPCOMING -> ACTIVE.

3. **Relational Lookups**:
   - `idx_candidate_election`: Loading candidates for a specific election ballot is a highly frequent operation.
   - `idx_vote_election`: Speeds up counting/validating votes inside an election boundary.
   - `idx_result_election`: Rapid read queries for building live charts and statistics. 

4. **Operational Queries**:
   - `idx_verification_status`: Allows admins to quickly see all `PENDING` verifications in their queue.
