import { jest, describe, it, expect } from '@jest/globals';
import { validateGenerateInput } from '../middleware/validation.js';

describe('Validation Unit Tests', () => {
  const validData = {
    driverName: 'Rajesh Kumar',
    supervisorName: 'Amit Sharma',
    tripDate: '2026-06-12',
    vehicleNumber: 'MH-12-PQ-9876',
    route: 'Mumbai Port to Pune Warehouse',
    deliveryStatus: 'Completed',
    tripIssues: 'None',
    delays: 'None',
    deliveryNotes: 'None'
  };

  const createExpressMocks = (bodyData) => {
    let nextCalled = false;
    const req = { body: bodyData };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = () => {
      nextCalled = true;
    };
    return { req, res, next, getNextCalled: () => nextCalled };
  };

  it('should pass with fully valid data', () => {
    const { req, res, next, getNextCalled } = createExpressMocks(validData);
    validateGenerateInput(req, res, next);
    expect(getNextCalled()).toBe(true);
    expect(res.status).not.toHaveBeenCalled();
  });

  it('should flag missing required fields', () => {
    const { req, res, next, getNextCalled } = createExpressMocks({ ...validData, driverName: '' });
    validateGenerateInput(req, res, next);
    expect(getNextCalled()).toBe(false);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Validation Error',
        details: expect.arrayContaining([expect.stringContaining('driverName')])
      })
    );
  });

  it('should reject invalid date formats', () => {
    const { req, res, next, getNextCalled } = createExpressMocks({ ...validData, tripDate: '12-06-2026' });
    validateGenerateInput(req, res, next);
    expect(getNextCalled()).toBe(false);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Validation Error',
        details: expect.arrayContaining([expect.stringContaining('tripDate')])
      })
    );
  });

  it('should reject driverName exceeding maximum length', () => {
    const longName = 'A'.repeat(101); // Limit is 100
    const { req, res, next, getNextCalled } = createExpressMocks({ ...validData, driverName: longName });
    validateGenerateInput(req, res, next);
    expect(getNextCalled()).toBe(false);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Validation Error',
        details: expect.arrayContaining([expect.stringContaining('driverName')])
      })
    );
  });

  it('should reject tripIssues exceeding maximum length', () => {
    const longIssues = 'A'.repeat(1001); // Limit is 1000
    const { req, res, next, getNextCalled } = createExpressMocks({ ...validData, tripIssues: longIssues });
    validateGenerateInput(req, res, next);
    expect(getNextCalled()).toBe(false);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'Validation Error',
        details: expect.arrayContaining([expect.stringContaining('tripIssues')])
      })
    );
  });
});
