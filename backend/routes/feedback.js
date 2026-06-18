import express from 'express';
import { handleCreateFeedback } from '../controllers/feedbackController.js';
import { validateFeedbackInput } from '../middleware/validation.js';

const router = express.Router();

router.post('/', validateFeedbackInput, handleCreateFeedback);

export default router;
