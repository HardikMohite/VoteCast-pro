import { Router } from 'express';
import { 
    getActiveElections, 
    getElectionCandidates, 
    submitVote 
} from '../controllers/voteController.js';
import { getProfile } from '../controllers/voterController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Protect all these routes to VOTER role only
router.use(requireAuth, requireRole('VOTER'));

router.get('/profile', getProfile);
router.get('/elections', getActiveElections);
router.get('/elections/:id/candidates', getElectionCandidates);
router.post('/vote', submitVote);

export default router;
