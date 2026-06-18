import prisma from '../config/prisma.js';
import * as localDb from './localJsonDb.js';

export const getAnalyticsData = async () => {
  try {
    // Dry run count check
    await prisma.generation.count();
  } catch (err) {
    console.warn('Prisma analytics check failed. Falling back to local JSON database analytics.');
    return await localDb.localGetAnalytics();
  }

  // 1. Total generations
  const totalReports = await prisma.generation.count();

  // 2. Average rating
  const avgRatingRes = await prisma.feedback.aggregate({
    _avg: {
      rating: true
    }
  });
  const averageRating = avgRatingRes._avg.rating ? parseFloat(avgRatingRes._avg.rating.toFixed(2)) : 0;

  // 3. Daily usage & Quality trends (process in JS for SQLite/PostgreSQL compatibility)
  const generations = await prisma.generation.findMany({
    select: {
      id: true,
      created_at: true,
      input_data: true
    },
    orderBy: {
      created_at: 'asc'
    }
  });

  const feedbacks = await prisma.feedback.findMany({
    select: {
      rating: true,
      generation: {
        select: {
          created_at: true
        }
      }
    },
    orderBy: {
      generation: {
        created_at: 'asc'
      }
    }
  });

  // Calculate daily usage (last 30 days)
  const dailyUsageMap = {};
  generations.forEach(gen => {
    const dateStr = gen.created_at.toISOString().split('T')[0];
    dailyUsageMap[dateStr] = (dailyUsageMap[dateStr] || 0) + 1;
  });

  const dailyUsage = Object.entries(dailyUsageMap).map(([date, count]) => ({
    date,
    count
  })).slice(-30);

  // Calculate quality trend (last 30 days)
  const dailyRatingsMap = {};
  feedbacks.forEach(fb => {
    if (fb.generation) {
      const dateStr = fb.generation.created_at.toISOString().split('T')[0];
      if (!dailyRatingsMap[dateStr]) {
        dailyRatingsMap[dateStr] = { sum: 0, count: 0 };
      }
      dailyRatingsMap[dateStr].sum += fb.rating;
      dailyRatingsMap[dateStr].count += 1;
    }
  });

  const qualityTrend = Object.entries(dailyRatingsMap).map(([date, data]) => ({
    date,
    avgRating: parseFloat((data.sum / data.count).toFixed(2))
  })).slice(-30);

  // 4. Bottleneck patterns keyword analysis
  const issuesCategoryCounts = {
    'Traffic / Road Congestion': 0,
    'Mechanical / Vehicle Breakdown': 0,
    'Weather / Climate Delays': 0,
    'Logistics / Customs / Dock Delays': 0,
    'Staff / Schedule Friction': 0
  };

  const keywords = {
    'Traffic / Road Congestion': ['traffic', 'congestion', 'jam', 'delay', 'road block', 'accident', 'detour', 'gridlock', 'toll'],
    'Mechanical / Vehicle Breakdown': ['breakdown', 'tire', 'puncture', 'engine', 'fuel', 'battery', 'mechanical', 'truck', 'maintenance', 'blowout'],
    'Weather / Climate Delays': ['rain', 'weather', 'storm', 'fog', 'snow', 'flood', 'monsoon', 'waterlogging'],
    'Logistics / Customs / Dock Delays': ['customs', 'dock', 'warehouse', 'loading', 'paperwork', 'manifest', 'delivery slot', 'receiver', 'cargo', 'e-way', 'seal'],
    'Staff / Schedule Friction': ['fatigue', 'sickness', 'illness', 'rest', 'shift', 'late departure', 'sleep']
  };

  generations.forEach(gen => {
    let inputObj = {};
    try {
      inputObj = typeof gen.input_data === 'string' ? JSON.parse(gen.input_data) : gen.input_data;
    } catch (e) {
      // ignore parsing error
    }

    if (inputObj) {
      const textToAnalyze = `${inputObj.tripIssues || ''} ${inputObj.delays || ''} ${inputObj.deliveryNotes || ''}`.toLowerCase();
      let matchedAny = false;

      for (const [category, words] of Object.entries(keywords)) {
        const matches = words.some(word => textToAnalyze.includes(word));
        if (matches) {
          issuesCategoryCounts[category]++;
          matchedAny = true;
        }
      }

      if (!matchedAny && textToAnalyze.trim().length > 10) {
        issuesCategoryCounts['Other Operations Issues'] = (issuesCategoryCounts['Other Operations Issues'] || 0) + 1;
      }
    }
  });

  const mostCommonIssues = Object.entries(issuesCategoryCounts)
    .map(([issue, count]) => ({ issue, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalReports,
    averageRating,
    dailyUsage,
    qualityTrend,
    mostCommonIssues
  };
};
