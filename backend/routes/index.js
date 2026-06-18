import express from 'express';
import generateRouter from './generate.js';
import historyRouter from './history.js';
import feedbackRouter from './feedback.js';
import templatesRouter from './templates.js';
import analyticsRouter from './analytics.js';

const router = express.Router();

router.use('/generate', generateRouter);
router.use('/history', historyRouter);
router.use('/feedback', feedbackRouter);
router.use('/templates', templatesRouter);
router.use('/', analyticsRouter);

export default router;
