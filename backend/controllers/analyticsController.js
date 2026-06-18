import { getAnalyticsData } from '../services/analyticsService.js';

export const handleGetAnalytics = async (req, res, next) => {
  try {
    const data = await getAnalyticsData();
    return res.json(data);
  } catch (error) {
    console.error('analyticsController.handleGetAnalytics Error:', error);
    next(error);
  }
};

export const handleGetAdminAnalytics = async (req, res, next) => {
  try {
    const data = await getAnalyticsData();
    
    // Add extra administrative/system diagnostic meta information
    const adminMeta = {
      systemTime: new Date().toISOString(),
      activeDatabase: process.env.DATABASE_URL ? 'PostgreSQL' : 'Default config',
      totalGenerationsCount: data.totalReports,
      nodeVersion: process.version,
      platform: process.platform
    };

    return res.json({
      ...data,
      adminMeta
    });
  } catch (error) {
    console.error('analyticsController.handleGetAdminAnalytics Error:', error);
    next(error);
  }
};
