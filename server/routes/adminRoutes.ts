import { Router } from 'express';
import { getDashboardStats, getVoters, getVotes, getAuthLogs } from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/stats', getDashboardStats);
router.get('/voters', getVoters);
router.get('/votes', getVotes);
router.get('/logs', getAuthLogs);

export default router;
