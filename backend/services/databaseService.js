import prisma from '../config/prisma.js';
import * as localDb from './localJsonDb.js';

// Helper to determine if DB is up by performing a dummy operation
let dbFallbackActive = false;
let connectionCheckPromise = null;

async function checkDbConnection() {
  if (connectionCheckPromise) {
    return connectionCheckPromise;
  }

  connectionCheckPromise = new Promise(async (resolve) => {
    // If we are in test env, check database connection with a very short timeout
    const timeoutDuration = process.env.NODE_ENV === 'test' ? 300 : 800;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database Connection Timeout')), timeoutDuration)
    );

    try {
      await Promise.race([
        prisma.$queryRaw`SELECT 1`,
        timeoutPromise
      ]);
      dbFallbackActive = false;
      resolve(false);
    } catch (err) {
      console.warn('Prisma PostgreSQL connection failed. Falling back to local JSON database: backend/local_db.json');
      dbFallbackActive = true;
      resolve(true);
    }
  });

  return connectionCheckPromise;
}

// Warm up the connection check cache
checkDbConnection().catch(() => {});

export const createGeneration = async ({
  driver,
  supervisor,
  inputData,
  aiOutput,
  responseTime
}) => {
  await checkDbConnection();
  if (dbFallbackActive) {
    return await localDb.localCreateGeneration({
      driver,
      supervisor,
      inputData,
      aiOutput,
      responseTime
    });
  }

  try {
    return await prisma.generation.create({
      data: {
        driver,
        supervisor,
        input_data: inputData,
        ai_output: aiOutput,
        response_time: responseTime
      }
    });
  } catch (error) {
    console.error('Prisma write failed, falling back to JSON db:', error.message);
    dbFallbackActive = true;
    return await localDb.localCreateGeneration({
      driver,
      supervisor,
      inputData,
      aiOutput,
      responseTime
    });
  }
};

export const getGenerations = async () => {
  await checkDbConnection();
  if (dbFallbackActive) {
    return await localDb.localGetGenerations();
  }

  try {
    return await prisma.generation.findMany({
      orderBy: {
        created_at: 'desc'
      }
    });
  } catch (error) {
    console.error('Prisma read failed, falling back to JSON db:', error.message);
    dbFallbackActive = true;
    return await localDb.localGetGenerations();
  }
};

export const getGenerationById = async (id) => {
  await checkDbConnection();
  if (dbFallbackActive) {
    return await localDb.localGetGenerationById(id);
  }

  try {
    return await prisma.generation.findUnique({
      where: { id },
      include: {
        feedback: {
          orderBy: {
            id: 'desc'
          }
        }
      }
    });
  } catch (error) {
    console.error('Prisma query failed, falling back to JSON db:', error.message);
    dbFallbackActive = true;
    return await localDb.localGetGenerationById(id);
  }
};

export const createFeedback = async ({
  generationId,
  rating,
  comment
}) => {
  await checkDbConnection();
  if (dbFallbackActive) {
    return await localDb.localCreateFeedback({
      generationId,
      rating,
      comment
    });
  }

  try {
    return await prisma.feedback.create({
      data: {
        generation_id: generationId,
        rating,
        comment
      }
    });
  } catch (error) {
    console.error('Prisma feedback write failed, falling back to JSON db:', error.message);
    dbFallbackActive = true;
    return await localDb.localCreateFeedback({
      generationId,
      rating,
      comment
    });
  }
};

export const getTemplates = async () => {
  await checkDbConnection();
  if (dbFallbackActive) {
    return await localDb.localGetTemplates();
  }

  try {
    return await prisma.template.findMany();
  } catch (error) {
    console.error('Prisma template load failed, falling back to JSON db:', error.message);
    dbFallbackActive = true;
    return await localDb.localGetTemplates();
  }
};

export const createTemplate = async ({ title, content }) => {
  await checkDbConnection();
  if (dbFallbackActive) {
    return await localDb.localCreateTemplate({ title, content });
  }

  try {
    return await prisma.template.create({
      data: {
        title,
        content
      }
    });
  } catch (error) {
    console.error('Prisma template write failed, falling back to JSON db:', error.message);
    dbFallbackActive = true;
    return await localDb.localCreateTemplate({ title, content });
  }
};

