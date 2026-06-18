import express from 'express';
import { handleGetHistory, handleGetHistoryById } from '../controllers/historyController.js';

const router = express.Router();

router.get('/', handleGetHistory);
router.get('/:id', handleGetHistoryById);

export default router;
