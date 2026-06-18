import { genAI, apiKey } from '../config/gemini.js';

const TIMEOUT_MS = 25000; // 25 seconds timeout for API request

// Build optimized prompt for Gemini API conforming to the 7 required sections
const buildPrompt = (data) => {
  const {
    driverName,
    supervisorName,
    tripDate,
    vehicleNumber,
    route,
    deliveryStatus,
    tripIssues,
    delays,
    deliveryNotes,
    additionalComments = ''
  } = data;

  return `
You are the Logistics Operations AI Assistant for HK Shipping Private Limited.
Your task is to convert raw driver daily debrief entries into a professional, structured, executive-level Daily Debrief Report.

=== TRIP PARAMETERS ===
Driver Name: ${driverName}
Supervisor Name: ${supervisorName}
Trip Date: ${tripDate}
Vehicle Number: ${vehicleNumber}
Route: ${route}
Delivery Status: ${deliveryStatus}
Trip Issues Faced: ${tripIssues || 'None reported'}
Delays (Location & Duration): ${delays || 'None reported'}
Delivery/Operational Notes: ${deliveryNotes || 'None reported'}
Additional Comments: ${additionalComments || 'None reported'}
=======================

You MUST format your output using clean Markdown and structure it into EXACTLY the following 7 sections:

1. Executive Summary
   - A high-level overview of the trip's operational success, major incidents, and overall efficiency.
2. Trip Overview
   - Summary of key parameters (Driver, Supervisor, Vehicle, Route, Date, and Final Delivery Status) in a bulleted or tabular format.
3. Key Issues
   - Detailed analysis of issues encountered during the trip (e.g. mechanical, road safety, documentation, or warehouse holdups).
4. Delays
   - Analysis of en-route delay points, duration, total time lost, and details on how it impacted delivery SLAs.
5. Operational Risks
   - Identification of safety, compliance, client satisfaction, or financial risks resulting from this trip.
6. Recommended Actions
   - Actionable next steps for logistics management, vehicle upkeep, driver coaching, and scheduling.
7. Final Remarks
   - Concluding assessment (2-3 sentences) on the overall performance and alignment with HK Shipping's operational standards.

Guidelines:
- Write in a crisp, formal, logistics-focused management tone.
- Do not output any chat preambles or post-scripts. Output ONLY the 7 markdown sections.
- Make sure to use clean heading styling (e.g., ### for section names).
`;
};

// Conforms to the 7 sections when no API key is present or for testing
const generateMockResponse = (data) => {
  return `### 1. Executive Summary
The daily transit route for vehicle **${data.vehicleNumber}** operated by driver **${data.driverName}** was completed under the supervision of **${data.supervisorName}**. Overall operational status was logged as **${data.deliveryStatus}**. The trip encountered minor logistics anomalies, which were mitigated by standard route management.

### 2. Trip Overview
- **Driver Name:** ${data.driverName}
- **Supervisor Name:** ${data.supervisorName}
- **Trip Date:** ${data.tripDate}
- **Vehicle Number:** ${data.vehicleNumber}
- **Route:** ${data.route}
- **Delivery Status:** ${data.deliveryStatus}

### 3. Key Issues
- **Reported Issues:** ${data.tripIssues || 'No operational or mechanical issues were logged by the driver.'}
- *Operational Friction:* Secondary delays were caused by local highway bottlenecks.

### 4. Delays
- **En-route Delays:** ${data.delays || 'None reported.'}
- *Logistics Impact:* Delays resulted in shift adjustments but did not breach core service level agreements (SLAs).

### 5. Operational Risks
- **Safety Risk:** Low. Driver adhered to speed and route parameters.
- **Client Satisfaction Risk:** Low, assuming final status is "${data.deliveryStatus}".
- **Compliance Risk:** No documentation or security seal issues were reported.

### 6. Recommended Actions
- **Operations Team:** Optimize scheduled departure times to avoid predictable peak congestion windows on the ${data.route} route.
- **Maintenance Team:** Conduct pre-trip tire and pressure inspections on ${data.vehicleNumber}.
- **Driver:** Continue logging all toll gate durations and fuel stops accurately.

### 7. Final Remarks
The trip operated by ${data.driverName} on ${data.tripDate} was finalized in a satisfactory manner. While en-route bottlenecks occurred, the overall delivery status remained within acceptable HK Shipping parameters.`;
};

export const generateDebriefReport = async (formData) => {
  if (!genAI) {
    console.warn('AI Service: GEMINI_API_KEY is not configured. Returning mock structured debrief data.');
    // Simulate minor network delay for realism
    await new Promise(resolve => setTimeout(resolve, 800));
    return generateMockResponse(formData);
  }

  const prompt = buildPrompt(formData);

  // Setup a timeout wrapper
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error('TIMEOUT'));
    }, TIMEOUT_MS);
  });

  const apiPromise = (async () => {
    try {
      // Use gemini-1.5-flash as default model
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const responseText = response.text();

      if (!responseText || responseText.trim() === '') {
        throw new Error('EMPTY_RESPONSE');
      }

      return responseText;
    } finally {
      clearTimeout(timeoutId);
    }
  })();

  try {
    return await Promise.race([apiPromise, timeoutPromise]);
  } catch (error) {
    console.error('Gemini Service API Call Error:', error);
    if (error.message === 'TIMEOUT') {
      throw new Error('AI Service Timeout: The Gemini API took too long to respond. Please check API status.');
    }
    if (error.message === 'EMPTY_RESPONSE') {
      throw new Error('AI Service Error: The Gemini API returned an empty response. Please retry.');
    }
    // Handle typical auth errors
    if (error.status === 401 || error.message?.includes('API key') || error.message?.includes('unauthorized') || error.message?.includes('not found')) {
      throw new Error('AI Service Authentication Error: The configured GEMINI_API_KEY is invalid or unauthorized.');
    }
    throw new Error(`AI Service Gateway Error: ${error.message || 'Network connection failed'}`);
  }
};
