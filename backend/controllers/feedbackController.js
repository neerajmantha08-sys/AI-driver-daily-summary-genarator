import { createFeedback, getGenerationById } from '../services/databaseService.js';

export const handleCreateFeedback = async (req, res, next) => {
  try {
    const { generationId, rating, comment = '' } = req.body;

    // Verify report exists
    const generation = await getGenerationById(generationId);
    if (!generation) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Generation report with ID '${generationId}' does not exist.`
      });
    }

    const feedback = await createFeedback({
      generationId,
      rating,
      comment
    });

    return res.status(201).json({
      message: 'Feedback submitted successfully',
      id: feedback.id,
      generationId: feedback.generation_id,
      rating: feedback.rating,
      comment: feedback.comment
    });
  } catch (error) {
    console.error('feedbackController Error:', error);
    next(error);
  }
};
