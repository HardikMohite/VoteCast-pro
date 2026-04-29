import { Router } from 'express';
import { 
    getAllElections, 
    createElection, 
    updateElection, 
    deleteElection, 
    updateElectionStatus 
} from '../controllers/electionController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Protect all these routes to ADMIN role only
router.use(requireAuth, requireRole('ADMIN'));

router.get('/', getAllElections);
router.post('/', createElection);
router.put('/:id', updateElection);
router.delete('/:id', deleteElection);
router.patch('/:id/status', updateElectionStatus);

export default router;
