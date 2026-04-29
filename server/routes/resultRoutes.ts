import { Router } from 'express';
import { getElectionResults, getElectionsForResults } from '../controllers/voteController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Protect this route, but allow both admins and voters
router.use(requireAuth);

router.get('/elections', getElectionsForResults);
router.get('/elections/:id', getElectionResults);

export default router;
