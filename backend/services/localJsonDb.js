import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.join(__dirname, '..', 'local_db.json');

const presetTemplates = [
  {
    id: "template-1",
    title: "Monsoon Delays on Route NH4",
    content: {
      driverName: "Rajesh Kumar",
      supervisorName: "Amit Sharma",
      tripDate: "2026-06-15",
      vehicleNumber: "MH-12-PQ-9876",
      route: "Mumbai Port to Pune Warehouse",
      deliveryStatus: "Partially Completed",
      tripIssues: "Heavy monsoon rains starting at Lonavala. Waterlogging on the highway lanes reduced speed to 20 km/h.",
      delays: "Lonavala Bypass (Monsoon congestion - 180 mins), Khalapur Toll Plaza (waterlogging - 40 mins)",
      deliveryNotes: "Cargo remains sealed. Delivered 70% of shipment; remaining rescheduled due to warehouse closure after midnight."
    }
  },
  {
    id: "template-2",
    title: "Mechanical Breakdown - Tire Blowout",
    content: {
      driverName: "Sanjay Singh",
      supervisorName: "Karan Johar",
      tripDate: "2026-06-14",
      vehicleNumber: "DL-01-AB-1234",
      route: "Delhi Terminal 3 to Jaipur Industrial Area",
      deliveryStatus: "Completed",
      tripIssues: "Rear-left tire blowout near Kotputli. Had to wait for the mobile maintenance squad to arrive with a replacement tire.",
      delays: "Kotputli Highway (Waiting for service vehicle & tire replacement - 120 mins)",
      deliveryNotes: "Seals verified and found intact. Consignment delivered in good condition after tire replacement."
    }
  },
  {
    id: "template-3",
    title: "Customs Hold at State Border",
    content: {
      driverName: "Gurcharan Singh",
      supervisorName: "Baldev Singh",
      tripDate: "2026-06-13",
      vehicleNumber: "HR-55-XY-5678",
      route: "Amritsar Hub to Delhi Border Checkpoint",
      deliveryStatus: "Pending",
      tripIssues: "Mismatch in the digital e-way bill description of cargo weight. Border customs officials held the vehicle for physical verification.",
      delays: "Shambhu Border Toll Checkpoint (Customs documents audit - 240 mins)",
      deliveryNotes: "Vehicle is currently parked at the customs yard. Supervisor is coordinating with compliance team to resolve the e-way bill discrepancies."
    }
  },
  {
    id: "template-4",
    title: "Traffic Gridlock & Toll Plaza Accident",
    content: {
      driverName: "Vijay Prasad",
      supervisorName: "Ramesh Nair",
      tripDate: "2026-06-12",
      vehicleNumber: "KA-03-MM-7788",
      route: "Chennai Port to Bangalore Electronic City",
      deliveryStatus: "Completed",
      tripIssues: "Major multi-vehicle collision near Hosur Toll Plaza blocked three lanes, causing a 5-kilometer gridlock.",
      delays: "Hosur Toll Plaza (Traffic accident clearing - 90 mins), Electronic City flyover entrance (heavy rush hour traffic - 30 mins)",
      deliveryNotes: "Client was notified in advance of the delay. Delivery completed within the extended SLA window."
    }
  },
  {
    id: "template-5",
    title: "Smooth Run - Minor Warehouse Delay",
    content: {
      driverName: "Arjun Rao",
      supervisorName: "Ramesh Nair",
      tripDate: "2026-06-11",
      vehicleNumber: "KA-51-ZZ-9900",
      route: "Bangalore Hub to Chennai Port",
      deliveryStatus: "Completed",
      tripIssues: "No major en-route issues. Minor waiting time at Chennai warehouse dock due to a queue of outgoing container vehicles.",
      delays: "Chennai Warehouse Dock 4 (Unloading queue - 25 mins)",
      deliveryNotes: "Empty container successfully returned to port authority. Pre-trip and post-trip vehicle checklist fully filled and signed."
    }
  }
];

// Read from JSON file
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      const initialDb = {
        generations: [],
        feedback: [],
        templates: presetTemplates
      };
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
      return initialDb;
    }
    const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading local JSON DB:', error);
    return { generations: [], feedback: [], templates: presetTemplates };
  }
}

// Write to JSON file
function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing local JSON DB:', error);
  }
}

// Generate UUID-like strings
function generateId() {
  return Math.random().toString(36).substring(2, 9) + '-' + Math.random().toString(36).substring(2, 9);
}

export const localCreateGeneration = async ({
  driver,
  supervisor,
  inputData,
  aiOutput,
  responseTime
}) => {
  const db = readDb();
  const newGen = {
    id: generateId(),
    driver,
    supervisor,
    input_data: inputData,
    ai_output: aiOutput,
    response_time: responseTime,
    created_at: new Date()
  };
  db.generations.push(newGen);
  writeDb(db);
  return newGen;
};

export const localGetGenerations = async () => {
  const db = readDb();
  // Return descending order of created_at
  return [...db.generations].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
};

export const localGetGenerationById = async (id) => {
  const db = readDb();
  const gen = db.generations.find(g => g.id === id);
  if (!gen) return null;
  // include feedback relations
  const relatedFeedback = db.feedback.filter(fb => fb.generation_id === id);
  return {
    ...gen,
    created_at: new Date(gen.created_at),
    feedback: relatedFeedback
  };
};

export const localCreateFeedback = async ({
  generationId,
  rating,
  comment
}) => {
  const db = readDb();
  const newFb = {
    id: generateId(),
    generation_id: generationId,
    rating,
    comment
  };
  db.feedback.push(newFb);
  writeDb(db);
  return newFb;
};

export const localGetTemplates = async () => {
  const db = readDb();
  return db.templates;
};

export const localCreateTemplate = async ({ title, content }) => {
  const db = readDb();
  const newTemplate = {
    id: generateId(),
    title,
    content
  };
  db.templates.push(newTemplate);
  writeDb(db);
  return newTemplate;
};

export const localGetAnalytics = async () => {
  const db = readDb();
  const totalReports = db.generations.length;
  
  const totalRating = db.feedback.reduce((sum, fb) => sum + fb.rating, 0);
  const averageRating = db.feedback.length > 0 ? parseFloat((totalRating / db.feedback.length).toFixed(2)) : 0;

  // Usage trends
  const dailyUsageMap = {};
  db.generations.forEach(gen => {
    const dateStr = new Date(gen.created_at).toISOString().split('T')[0];
    dailyUsageMap[dateStr] = (dailyUsageMap[dateStr] || 0) + 1;
  });

  const dailyUsage = Object.entries(dailyUsageMap).map(([date, count]) => ({
    date,
    count
  })).sort((a, b) => a.date.localeCompare(b.date)).slice(-30);

  // Quality trends
  const dailyRatingsMap = {};
  db.feedback.forEach(fb => {
    const gen = db.generations.find(g => g.id === fb.generation_id);
    if (gen) {
      const dateStr = new Date(gen.created_at).toISOString().split('T')[0];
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
  })).sort((a, b) => a.date.localeCompare(b.date)).slice(-30);

  // Bottleneck patterns keyword analysis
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

  db.generations.forEach(gen => {
    let inputObj = typeof gen.input_data === 'string' ? JSON.parse(gen.input_data) : gen.input_data;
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
