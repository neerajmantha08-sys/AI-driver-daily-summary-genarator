import express from 'express';
import { handleGetTemplates, handleCreateTemplate } from '../controllers/templateController.js';
import { validateTemplateInput } from '../middleware/validation.js';

const router = express.Router();

router.get('/', handleGetTemplates);
router.post('/', validateTemplateInput, handleCreateTemplate);

export default router;
