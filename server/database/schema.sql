-- MySQL Database Schema for Online Voting System

-- 1. admin
CREATE TABLE admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. voter
CREATE TABLE voter (
    voter_id INT AUTO_INCREMENT PRIMARY KEY,
    national_id_number VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. election
CREATE TABLE election (
    election_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    election_type VARCHAR(100) DEFAULT 'GENERAL',
    status ENUM('UPCOMING', 'ACTIVE', 'COMPLETED') DEFAULT 'UPCOMING',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES admin(admin_id) ON DELETE SET NULL
);

-- 4. candidate
CREATE TABLE candidate (
    candidate_id INT AUTO_INCREMENT PRIMARY KEY,
    election_id INT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    party_name VARCHAR(100),
    age INT,
    gender ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
    symbol_url TEXT,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES election(election_id) ON DELETE CASCADE
);

-- 5. vote
CREATE TABLE vote (
    vote_id INT AUTO_INCREMENT PRIMARY KEY,
    voter_id INT NOT NULL,
    election_id INT NOT NULL,
    candidate_id INT NOT NULL,
    voting_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id) REFERENCES voter(voter_id) ON DELETE CASCADE,
    FOREIGN KEY (election_id) REFERENCES election(election_id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidate(candidate_id) ON DELETE CASCADE,
    -- Ensure one voter can vote only once per election
    CONSTRAINT unique_vote_per_election UNIQUE (voter_id, election_id)
);

-- 6. result
CREATE TABLE result (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    election_id INT NOT NULL,
    candidate_id INT NOT NULL,
    total_votes INT DEFAULT 0,
    last_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (election_id) REFERENCES election(election_id) ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidate(candidate_id) ON DELETE CASCADE,
    CONSTRAINT unique_result_candidate UNIQUE (election_id, candidate_id)
);

-- 7. authentication_log
CREATE TABLE authentication_log (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_type ENUM('VOTER', 'ADMIN') NOT NULL,
    user_id INT NOT NULL,
    action ENUM('LOGIN', 'LOGOUT') DEFAULT 'LOGIN',
    log_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_success BOOLEAN DEFAULT TRUE,
    INDEX idx_auth_user (user_type, user_id)
);

-- 8. verification
CREATE TABLE verification (
    verification_id INT AUTO_INCREMENT PRIMARY KEY,
    voter_id INT NOT NULL,
    document_type ENUM('ID_CARD', 'PASSPORT', 'DRIVING_LICENSE') NOT NULL,
    document_url VARCHAR(255) NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    verified_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id) REFERENCES voter(voter_id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES admin(admin_id) ON DELETE SET NULL
);

-- 9. notification
CREATE TABLE notification (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_type ENUM('VOTER', 'ADMIN') NOT NULL,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_notif_user (user_type, user_id)
);

-- Indexes for performance
CREATE INDEX idx_voter_email ON voter(email);
CREATE INDEX idx_voter_national_id ON voter(national_id_number);
CREATE INDEX idx_election_status ON election(status);
CREATE INDEX idx_election_dates ON election(start_time, end_time);
CREATE INDEX idx_vote_election ON vote(election_id);
CREATE INDEX idx_result_election ON result(election_id);
CREATE INDEX idx_candidate_election ON candidate(election_id);
CREATE INDEX idx_verification_status ON verification(status);
