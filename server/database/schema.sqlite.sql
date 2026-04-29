-- SQLite Database Schema for Online Voting System

CREATE TABLE IF NOT EXISTS admin (
    admin_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS voter (
    voter_id INTEGER PRIMARY KEY AUTOINCREMENT,
    national_id_number VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS election (
    election_id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    election_type VARCHAR(100) DEFAULT 'GENERAL',
    status VARCHAR(50) DEFAULT 'UPCOMING',
    created_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES admin(admin_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS candidate (
    candidate_id INTEGER PRIMARY KEY AUTOINCREMENT,
    election_id INTEGER NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    party_name VARCHAR(100),
    age INTEGER,
    gender VARCHAR(50),
    symbol_url TEXT,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES election(election_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vote (
    vote_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_id INTEGER NOT NULL,
    election_id INTEGER NOT NULL,
    candidate_id INTEGER NOT NULL,
    voting_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id) REFERENCES voter(voter_id) ON DELETE CASCADE,
    FOREIGN KEY (election_id) REFERENCES election(election_id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidate(candidate_id) ON DELETE CASCADE,
    UNIQUE (voter_id, election_id)
);

CREATE TABLE IF NOT EXISTS result (
    result_id INTEGER PRIMARY KEY AUTOINCREMENT,
    election_id INTEGER NOT NULL,
    candidate_id INTEGER NOT NULL,
    total_votes INTEGER DEFAULT 0,
    last_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES election(election_id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidate(candidate_id) ON DELETE CASCADE,
    UNIQUE (election_id, candidate_id)
);

CREATE TRIGGER IF NOT EXISTS result_updated_at AFTER UPDATE ON result
BEGIN
    UPDATE result SET last_updated_at = CURRENT_TIMESTAMP WHERE result_id = new.result_id;
END;

CREATE TABLE IF NOT EXISTS authentication_log (
    log_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_type VARCHAR(50) NOT NULL,
    user_id INTEGER NOT NULL,
    action VARCHAR(50) DEFAULT 'LOGIN',
    log_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_success BOOLEAN DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_auth_user ON authentication_log (user_type, user_id);

CREATE TABLE IF NOT EXISTS verification (
    verification_id INTEGER PRIMARY KEY AUTOINCREMENT,
    voter_id INTEGER NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    document_url VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    verified_by INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id) REFERENCES voter(voter_id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES admin(admin_id) ON DELETE SET NULL
);

CREATE TRIGGER IF NOT EXISTS verification_updated_at AFTER UPDATE ON verification
BEGIN
    UPDATE verification SET updated_at = CURRENT_TIMESTAMP WHERE verification_id = new.verification_id;
END;

CREATE TABLE IF NOT EXISTS notification (
    notification_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_type VARCHAR(50) NOT NULL,
    user_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notif_user ON notification (user_type, user_id);

CREATE INDEX IF NOT EXISTS idx_voter_email ON voter(email);
CREATE INDEX IF NOT EXISTS idx_voter_national_id ON voter(national_id_number);
CREATE INDEX IF NOT EXISTS idx_election_status ON election(status);
CREATE INDEX IF NOT EXISTS idx_election_dates ON election(start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_vote_election ON vote(election_id);
CREATE INDEX IF NOT EXISTS idx_result_election ON result(election_id);
CREATE INDEX IF NOT EXISTS idx_candidate_election ON candidate(election_id);
CREATE INDEX IF NOT EXISTS idx_verification_status ON verification(status);
