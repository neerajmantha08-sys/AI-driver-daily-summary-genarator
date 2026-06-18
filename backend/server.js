import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import prisma from './config/prisma.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS
app.use(cors({
  origin: '*', // In production, replace with specific frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parse JSON request bodies
app.use(express.json());

// Mount API Router
app.use('/api', apiRouter);

// Health Check Endpoint
app.get('/health', async (req, res) => {
  let dbStatus = 'UP';
  try {
    // Run a quick query to verify DB connection
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    console.error('Health Check DB Error:', err.message);
    dbStatus = 'DOWN';
  }

  res.json({
    status: 'UP',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Mount Global Error Handler Middleware
app.use(errorHandler);

// Database check & start server
async function startServer() {
  try {
    console.log('Database: Checking connection...');
    await prisma.$connect();
    console.log('Database: Connection established successfully.');
  } catch (error) {
    console.warn('Database connection warning: Prisma client could not establish connection. Ensure DATABASE_URL is configured.');
    console.warn(error.message);
  }

  if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
      console.log(`HK Shipping Debrief Server running on port ${PORT}`);
    });
  }
}

startServer();

// Export app for integration tests
export default app;
