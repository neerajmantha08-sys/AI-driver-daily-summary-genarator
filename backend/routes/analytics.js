import express from 'express';
import { handleGetAnalytics, handleGetAdminAnalytics } from '../controllers/analyticsController.js';

const router = express.Router();

// Maps GET /api/analytics and GET /api/admin/analytics
router.get('/analytics', handleGetAnalytics);
router.get('/admin/analytics', handleGetAdminAnalytics);

export default router;
