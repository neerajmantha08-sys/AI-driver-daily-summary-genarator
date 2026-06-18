import { jest, describe, it, expect, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../server.js';
import prisma from '../config/prisma.js';

// Stub Prisma Client methods to allow offline integration testing without database connections
prisma.generation.create = jest.fn().mockImplementation(({ data }) => {
  return Promise.resolve({
    id: '00000000-0000-0000-0000-000000000001',
    driver: data.driver,
    supervisor: data.supervisor,
    input_data: JSON.stringify(data.input_data),
    ai_output: data.ai_output,
    created_at: new Date(),
    response_time: data.response_time
  });
});

prisma.generation.findMany = jest.fn().mockResolvedValue([
  {
    id: '00000000-0000-0000-0000-000000000001',
    driver: 'Rajesh Kumar',
    supervisor: 'Amit Sharma',
    input_data: JSON.stringify({
      driverName: 'Rajesh Kumar',
      supervisorName: 'Amit Sharma',
      tripDate: '2026-06-12',
      vehicleNumber: 'MH-12-PQ-9876',
      route: 'Mumbai Port to Pune Warehouse',
      deliveryStatus: 'Completed',
      tripIssues: 'Traffic delays near toll plaza',
      delays: '45 mins at toll plaza',
      deliveryNotes: 'Cargo seals checked and verified on arrival'
    }),
    ai_output: '### 1. Executive Summary\nTrip completed.',
    created_at: new Date(),
    response_time: 1200
  }
]);

prisma.generation.findUnique = jest.fn().mockImplementation((args) => {
  const id = args.where.id;
  if (id === '00000000-0000-0000-0000-000000000000') {
    return Promise.resolve(null);
  }
  return Promise.resolve({
    id: id,
    driver: 'Rajesh Kumar',
    supervisor: 'Amit Sharma',
    input_data: JSON.stringify({
      driverName: 'Rajesh Kumar',
      supervisorName: 'Amit Sharma',
      tripDate: '2026-06-12',
      vehicleNumber: 'MH-12-PQ-9876',
      route: 'Mumbai Port to Pune Warehouse',
      deliveryStatus: 'Completed',
      tripIssues: 'Traffic delays near toll plaza',
      delays: '45 mins at toll plaza',
      deliveryNotes: 'Cargo seals checked and verified on arrival'
    }),
    ai_output: '### 1. Executive Summary\nTrip completed.',
    created_at: new Date(),
    response_time: 1200,
    feedback: [
      {
        id: 'feedback-uuid-123',
        generation_id: id,
        rating: 5,
        comment: 'AI parsed operational points perfectly.'
      }
    ]
  });
});

prisma.feedback.create = jest.fn().mockImplementation(({ data }) => {
  return Promise.resolve({
    id: 'feedback-uuid-123',
    generation_id: data.generation_id,
    rating: data.rating,
    comment: data.comment
  });
});

prisma.feedback.aggregate = jest.fn().mockResolvedValue({
  _avg: {
    rating: 4.5
  }
});

prisma.generation.count = jest.fn().mockResolvedValue(1);

prisma.feedback.findMany = jest.fn().mockResolvedValue([
  {
    rating: 5,
    generation: {
      created_at: new Date()
    }
  }
]);

prisma.template.findMany = jest.fn().mockResolvedValue([
  {
    id: 'template-uuid-123',
    title: 'Monsoon Delays',
    content: {
      driverName: 'Rajesh Kumar'
    }
  }
]);

describe('HK Shipping Driver Debrief API Integration Tests', () => {
  let createdReportId = null;

  // Cleanup Prisma connections after tests
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('GET /health', () => {
    it('should return 200 OK and health status', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('status', 'UP');
      expect(res.body).toHaveProperty('database');
    });
  });

  describe('POST /api/generate', () => {
    it('should return 400 Bad Request if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/generate')
        .send({
          driverName: '', // Empty
          supervisorName: 'Amit Sharma'
          // Other fields missing
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Validation Error');
      expect(res.body.details.length).toBeGreaterThan(0);
    });

    it('should return 400 Bad Request if date is in invalid format', async () => {
      const res = await request(app)
        .post('/api/generate')
        .send({
          driverName: 'Rajesh Kumar',
          supervisorName: 'Amit Sharma',
          tripDate: '12-06-2026', // Invalid format (should be YYYY-MM-DD)
          vehicleNumber: 'MH-12-PQ-9876',
          route: 'Mumbai to Pune',
          deliveryStatus: 'Completed'
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.details[0]).toContain('tripDate');
    });

    it('should generate a report and return 201 Created on valid input', async () => {
      const res = await request(app)
        .post('/api/generate')
        .send({
          driverName: 'Rajesh Kumar',
          supervisorName: 'Amit Sharma',
          tripDate: '2026-06-12',
          vehicleNumber: 'MH-12-PQ-9876',
          route: 'Mumbai Port to Pune Warehouse',
          deliveryStatus: 'Completed',
          tripIssues: 'Traffic delays near toll plaza',
          delays: '45 mins at toll plaza',
          deliveryNotes: 'Cargo seals checked and verified on arrival'
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('aiResponse');
      expect(res.body.driverName).toEqual('Rajesh Kumar');
      
      createdReportId = res.body.id; // Store for subsequent tests
    });
  });

  describe('POST /api/feedback', () => {
    it('should return 400 Bad Request on invalid rating', async () => {
      const res = await request(app)
        .post('/api/feedback')
        .send({
          generationId: createdReportId,
          rating: 6, // Invalid rating (must be 1-5)
          comment: 'Invalid star'
        });

      expect(res.statusCode).toEqual(400);
    });

    it('should return 404 Not Found if generationId does not exist', async () => {
      const res = await request(app)
        .post('/api/feedback')
        .send({
          generationId: '00000000-0000-0000-0000-000000000000', // Non-existent UUID
          rating: 5,
          comment: 'Great'
        });

      expect(res.statusCode).toEqual(404);
    });

    it('should save feedback and return 201 Created on valid input', async () => {
      const res = await request(app)
        .post('/api/feedback')
        .send({
          generationId: createdReportId,
          rating: 5,
          comment: 'AI parsed operational points perfectly.'
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.rating).toEqual(5);
    });
  });

  describe('GET /api/history', () => {
    it('should return 200 OK and list past reports', async () => {
      const res = await request(app).get('/api/history');
      expect(res.statusCode).toEqual(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty('id');
    });
  });

  describe('GET /api/history/:id', () => {
    it('should return 404 if ID is missing or incorrect', async () => {
      const res = await request(app).get('/api/history/00000000-0000-0000-0000-000000000000');
      expect(res.statusCode).toEqual(404);
    });

    it('should return 200 OK and report details including feedback', async () => {
      const res = await request(app).get(`/api/history/${createdReportId}`);
      expect(res.statusCode).toEqual(200);
      expect(res.body.id).toEqual(createdReportId);
      expect(res.body.feedback.length).toBeGreaterThan(0);
      expect(res.body.feedback[0].rating).toEqual(5);
    });
  });

  describe('GET /api/analytics', () => {
    it('should return 200 OK and analytics payload', async () => {
      const res = await request(app).get('/api/analytics');
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('totalReports');
      expect(res.body).toHaveProperty('averageRating');
      expect(res.body).toHaveProperty('mostCommonIssues');
      expect(res.body.totalReports).toBeGreaterThan(0);
    });
  });
});
