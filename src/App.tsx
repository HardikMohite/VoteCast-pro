import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { VoterDashboard } from './pages/VoterDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminElections } from './pages/admin/AdminElections';
import { AdminCandidates } from './pages/admin/AdminCandidates';
import { AdminVerifications } from './pages/admin/AdminVerifications';
import { AdminVoters } from './pages/admin/AdminVoters';
import { AdminVotes } from './pages/admin/AdminVotes';
import { AdminLogs } from './pages/admin/AdminLogs';
import { ResultsPage } from './pages/shared/ResultsPage';
import { VoterVerification } from './pages/voter/VoterVerification';
import { VoterProfile } from './pages/voter/VoterProfile';
import { VoterElections } from './pages/voter/VoterElections';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/dashboard" element={<VoterDashboard />} />
        <Route path="/verification" element={<VoterVerification />} />
        <Route path="/elections" element={<VoterElections />} />
        <Route path="/profile" element={<VoterProfile />} />
        <Route path="/results" element={<ResultsPage role="VOTER" />} />
        
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/voters" element={<AdminVoters />} />
        <Route path="/admin/elections" element={<AdminElections />} />
        <Route path="/admin/candidates" element={<AdminCandidates />} />
        <Route path="/admin/votes" element={<AdminVotes />} />
        <Route path="/admin/verifications" element={<AdminVerifications />} />
        <Route path="/admin/logs" element={<AdminLogs />} />
        <Route path="/admin/results" element={<ResultsPage role="ADMIN" />} />
      </Routes>
    </Router>
  );
}

