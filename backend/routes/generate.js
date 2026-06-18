import express from 'express';
import { handleGenerate } from '../controllers/generateController.js';
import { validateGenerateInput } from '../middleware/validation.js';

const router = express.Router();

router.post('/', validateGenerateInput, handleGenerate);

export default router;
