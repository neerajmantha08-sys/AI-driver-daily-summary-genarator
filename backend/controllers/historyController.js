import { getGenerations, getGenerationById } from '../services/databaseService.js';

export const handleGetHistory = async (req, res, next) => {
  try {
    const generations = await getGenerations();
    
    // Map to API response structure matching old API
    const mapped = generations.map(g => {
      const input = typeof g.input_data === 'string' ? JSON.parse(g.input_data) : g.input_data;
      return {
        id: g.id,
        driverName: g.driver,
        supervisorName: g.supervisor,
        tripDate: input?.tripDate || g.created_at.toISOString().split('T')[0],
        vehicleNumber: input?.vehicleNumber || '',
        route: input?.route || '',
        inputData: input,
        aiResponse: g.ai_output,
        createdAt: g.created_at,
        responseTime: g.response_time
      };
    });

    return res.json(mapped);
  } catch (error) {
    console.error('historyController.handleGetHistory Error:', error);
    next(error);
  }
};

export const handleGetHistoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const generation = await getGenerationById(id);

    if (!generation) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Debrief report with ID '${id}' was not found.`
      });
    }

    const input = typeof generation.input_data === 'string' ? JSON.parse(generation.input_data) : generation.input_data;
    
    const feedbackList = generation.feedback.map(fb => ({
      id: fb.id,
      rating: fb.rating,
      comment: fb.comment
    }));

    return res.json({
      id: generation.id,
      driverName: generation.driver,
      supervisorName: generation.supervisor,
      tripDate: input?.tripDate || generation.created_at.toISOString().split('T')[0],
      vehicleNumber: input?.vehicleNumber || '',
      route: input?.route || '',
      inputData: input,
      aiResponse: generation.ai_output,
      createdAt: generation.created_at,
      responseTime: generation.response_time,
      feedback: feedbackList
    });
  } catch (error) {
    console.error('historyController.handleGetHistoryById Error:', error);
    next(error);
  }
};
