import { Router } from 'express';
import { 
    getCandidates, 
    createCandidate, 
    updateCandidate, 
    deleteCandidate 
} from '../controllers/candidateController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Protect all these routes to ADMIN role only
router.use(requireAuth, requireRole('ADMIN'));

router.get('/', getCandidates);
router.post('/', createCandidate);
router.put('/:id', updateCandidate);
router.delete('/:id', deleteCandidate);

export default router;
