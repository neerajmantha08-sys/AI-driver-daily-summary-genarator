import { getTemplates, createTemplate } from '../services/databaseService.js';

export const handleGetTemplates = async (req, res, next) => {
  try {
    const templates = await getTemplates();
    return res.json(templates);
  } catch (error) {
    console.error('templateController.handleGetTemplates Error:', error);
    next(error);
  }
};

export const handleCreateTemplate = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const template = await createTemplate({ title, content });
    return res.status(201).json(template);
  } catch (error) {
    console.error('templateController.handleCreateTemplate Error:', error);
    next(error);
  }
};
