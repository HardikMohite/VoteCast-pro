import { Router } from 'express';
import { registerVoter, loginVoter, loginAdmin, logout, refreshToken } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.post('/register', registerVoter);
router.post('/login', loginVoter);
router.post('/admin/login', loginAdmin);
router.post('/refresh', refreshToken);

// Protected routes
router.post('/logout', requireAuth, logout);

export default router;
