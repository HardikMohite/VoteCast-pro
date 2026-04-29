-- Dummy Data for Online Voting System

-- 1. Insert Admins
INSERT INTO admin (username, email, password_hash) VALUES 
('admin_sarah', 'sarah@votecast.pro', '$2b$10$dummyHashAdmin1'),
('admin_james', 'james@votecast.pro', '$2b$10$dummyHashAdmin2');

-- 2. Insert Voters
INSERT INTO voter (national_id_number, first_name, last_name, email, password_hash, is_verified) VALUES 
('NID-9001', 'Alice', 'Smith', 'alice@example.com', '$2b$10$dummyHashVoter1', TRUE),
('NID-9002', 'Bob', 'Johnson', 'bob@example.com', '$2b$10$dummyHashVoter2', TRUE),
('NID-9003', 'Charlie', 'Davis', 'charlie@example.com', '$2b$10$dummyHashVoter3', FALSE);

-- 3. Insert Elections
INSERT INTO election (title, description, start_time, end_time, election_type, status, created_by) VALUES 
('National Student Representative Election 2024', 'Annual election to select the national student board.', '2024-10-12 00:00:00', '2024-10-20 23:59:59', 'GENERAL', 'ACTIVE', 1),
('Technology Committee Head', 'Election for the head of the IT department committee.', '2024-12-01 00:00:00', '2024-12-05 23:59:59', 'INTERNAL', 'UPCOMING', 2);

-- 4. Insert Candidates
INSERT INTO candidate (election_id, full_name, party_name, age, gender, symbol_url, bio) VALUES 
(1, 'Arthur Miller', 'Transparency & Reform Party', 45, 'MALE', 'https://api.dicebear.com/7.x/initials/svg?seed=AM&backgroundColor=0ea5e9,38bdf8', 'Arthur has 5 years of experience in student leadership.'),
(1, 'Linda Chen', 'Innovation & Digital Growth Group', 38, 'FEMALE', 'https://api.dicebear.com/7.x/initials/svg?seed=LC&backgroundColor=10b981,34d399', 'Linda aims to digitize all student records.'),
(1, 'Robert Knight', 'Student Welfare Collective', 42, 'MALE', 'https://api.dicebear.com/7.x/initials/svg?seed=RK&backgroundColor=f59e0b,fbbf24', 'Robert is a strong advocate for student mental health.'),
(2, 'Sophia Anderson', 'Tech Forward', 24, 'FEMALE', 'https://api.dicebear.com/7.x/initials/svg?seed=SA&backgroundColor=db2777,f472b6', 'Sophia is a full-stack developer running for Tech Head.');

-- 5. Insert Votes
INSERT INTO vote (voter_id, election_id, candidate_id, voting_token, ip_address) VALUES 
(1, 1, 2, 'TOKEN_ALICE_1_2_HASH', '192.168.1.100'),
(2, 1, 2, 'TOKEN_BOB_1_2_HASH', '192.168.1.101');

-- 6. Insert Results
INSERT INTO result (election_id, candidate_id, total_votes) VALUES 
(1, 1, 0),
(1, 2, 2),
(1, 3, 0),
(2, 4, 0);

-- 7. Insert Authentication Logs
INSERT INTO authentication_log (user_type, user_id, action, ip_address, user_agent, is_success) VALUES 
('ADMIN', 1, 'LOGIN', '10.0.0.5', 'Mozilla/5.0...', TRUE),
('VOTER', 1, 'LOGIN', '192.168.1.100', 'Mozilla/5.0...', TRUE),
('VOTER', 3, 'LOGIN', '192.168.1.150', 'Mozilla/5.0...', FALSE);

-- 8. Insert Verifications
INSERT INTO verification (voter_id, document_type, document_url, status, verified_by) VALUES 
(1, 'ID_CARD', 'https://storage.votecast.com/docs/nid-9001.jpg', 'APPROVED', 1),
(2, 'PASSPORT', 'https://storage.votecast.com/docs/pass-9002.jpg', 'APPROVED', 2),
(3, 'DRIVING_LICENSE', 'https://storage.votecast.com/docs/dl-9003.jpg', 'PENDING', NULL);

-- 9. Insert Notifications
INSERT INTO notification (user_type, user_id, title, message, is_read) VALUES 
('VOTER', 1, 'Vote Confirmation', 'Your vote for National Student Representative Election 2024 has been recorded safely.', FALSE),
('VOTER', 3, 'Verification Pending', 'Please allow 24 hours for your document to be verified.', FALSE),
('ADMIN', 1, 'Election Started', 'The National Student Representative Election 2024 is now active.', TRUE);
