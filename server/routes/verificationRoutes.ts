import { Router } from 'express';
import { 
    getMyVerification, 
    submitVerification, 
    getPendingVerifications, 
    updateVerificationStatus 
} from '../controllers/verificationController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

// Voter Routes
router.get('/me', requireRole('VOTER'), getMyVerification);
router.post('/upload', requireRole('VOTER'), submitVerification);

// Admin Routes
router.get('/pending', requireRole('ADMIN'), getPendingVerifications);
router.patch('/:id/status', requireRole('ADMIN'), updateVerificationStatus);

export default router;
