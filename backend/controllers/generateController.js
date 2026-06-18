import { generateDebriefReport } from '../services/geminiService.js';
import { createGeneration } from '../services/databaseService.js';

export const handleGenerate = async (req, res, next) => {
  const startTime = Date.now();
  try {
    const {
      driverName,
      supervisorName,
      tripDate,
      vehicleNumber,
      route,
      deliveryStatus,
      tripIssues = '',
      delays = '',
      deliveryNotes = '',
      additionalComments = ''
    } = req.body;

    const inputDataObj = {
      driverName,
      supervisorName,
      tripDate,
      vehicleNumber,
      route,
      deliveryStatus,
      tripIssues,
      delays,
      deliveryNotes,
      additionalComments
    };

    // Call Gemini Service
    let aiOutput;
    try {
      aiOutput = await generateDebriefReport(inputDataObj);
    } catch (aiError) {
      console.error('Gemini Service Failed inside Controller:', aiError);
      return res.status(aiError.message.includes('Authentication') ? 401 : 502).json({
        error: aiError.message.includes('Authentication') ? 'AI Authentication Error' : 'AI Generation Error',
        message: aiError.message
      });
    }

    const responseTime = Date.now() - startTime;

    // Save generation in PostgreSQL database via Prisma
    const generation = await createGeneration({
      driver: driverName,
      supervisor: supervisorName,
      inputData: inputDataObj, // maps to Json in Prisma
      aiOutput,
      responseTime
    });

    return res.status(201).json({
      id: generation.id,
      driver: generation.driver,
      driverName: generation.driver,
      supervisor: generation.supervisor,
      supervisorName: generation.supervisor,
      input_data: generation.input_data,
      inputData: inputDataObj,
      ai_output: generation.ai_output,
      aiResponse: generation.ai_output,
      created_at: generation.created_at,
      createdAt: generation.created_at,
      response_time: generation.response_time,
      responseTime: generation.response_time,
      tripDate,
      vehicleNumber,
      route
    });

  } catch (error) {
    console.error('generateController Error:', error);
    next(error);
  }
};
