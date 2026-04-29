import { Router } from 'express';
import authRoutes from './authRoutes.js';
import adminRoutes from './adminRoutes.js';
import electionRoutes from './electionRoutes.js';
import candidateRoutes from './candidateRoutes.js';
import voterRoutes from './voterRoutes.js';
import resultRoutes from './resultRoutes.js';
import verificationRoutes from './verificationRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = Router();

// Auth Routes
router.use('/auth', authRoutes);

// Admin Routes
router.use('/admin', adminRoutes);
router.use('/admin/elections', electionRoutes);
router.use('/admin/candidates', candidateRoutes);

// Voter Routes
router.use('/voter', voterRoutes);

// Shared Routes
router.use('/results', resultRoutes);
router.use('/verifications', verificationRoutes);
router.use('/notifications', notificationRoutes);

// Test Route
router.get('/welcome', (req, res) => {
    res.json({ message: "Welcome to the VoteCast Pro API!" });
});

export default router;
