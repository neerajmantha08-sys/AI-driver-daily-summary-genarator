# AI Driver Daily Debrief Summary Generator (HK Shipping Pvt. Ltd.)

An AI-powered operational log parser and management reporting portal built for **HK Shipping Private Limited**. 

Drivers and supervisors enter raw trip parameters (driver and supervisor names, vehicle numbers, route locations, delay durations, and logistical problems), and the AI produces a structured, professional, 7-section management report detailing risk analysis and operational mitigation steps.

---

## 🛠️ Technology Stack

- **Frontend**: React.js (Vite, client-side HashRouting, Lucide Icons, jsPDF, Vanilla CSS glassmorphic design)
- **Backend**: Node.js, Express.js (Router, Controllers, Services, Middleware pattern), CORS, dotenv
- **AI Integration**: Google Gemini API (`@google/generative-ai` gemini-1.5-flash) with offline developer mock stubs
- **Database**: PostgreSQL with **Prisma ORM**

---

## 📂 Project Structure

```text
AI-Driver-Debrief/
│
├── database/                 # Prisma DB Schema & Seed Data
│   ├── schema.prisma         # Database schema for generations, feedback, templates
│   └── seed.js               # Initializer script for 5 template presets
│
├── frontend/                 # React SPA client
│   ├── src/
│   │   ├── components/       # Reusable modular UI components
│   │   │   ├── InputForm.jsx          # Trip parameters form with validation
│   │   │   ├── OutputCard.jsx         # Rendered report markdown with action buttons
│   │   │   ├── HistoryList.jsx        # Table grid for past logs & detail viewer
│   │   │   ├── RatingPanel.jsx        # Review forms for report quality checks
│   │   │   ├── AnalyticsDashboard.jsx # SVG graphical analytics charts
│   │   │   ├── LoadingSpinner.jsx     # Shipping-themed loading spinner
│   │   │   └── TemplatePanel.jsx      # Buttons to load preset scenario templates
│   │   ├── pages/            # Layout view routes
│   │   │   ├── Home.jsx               # Dashboard Hub
│   │   │   ├── DebriefGenerator.jsx   # Form and output generation interface
│   │   │   ├── History.jsx            # Archive logs list
│   │   │   └── Analytics.jsx          # Operation charts
│   │   ├── App.jsx           # Sidebar shell layout & health checker
│   │   └── App.css           # Logistics-theme styles & animations
│   ├── package.json
│   └── vite.config.js
│
├── backend/                  # Node/Express API Server
│   ├── config/               # Prisma and Gemini client initializers
│   ├── controllers/          # Endpoint controllers mapping requests to responses
│   ├── services/             # Core business logics (Gemini, DB, Analytics)
│   ├── middleware/           # Validation and error handling middlewares
│   ├── routes/               # Express routing endpoints
│   ├── tests/                # Jest & Supertest integration suite
│   ├── server.js             # Main server execution point
│   ├── package.json
│   └── .env.example
│
├── docs/                     # Guides
│   ├── installation.md       # Local installation guides
│   └── deployment.md         # Production deployment guides
└── README.md
```

---

## 🚀 Quick Start (Local Run)

### 1. Environment Configurations

Navigate to `backend` and create your local variables configuration file:
```bash
cd backend
cp .env.example .env
```

Open `.env` and set your PostgreSQL database connection URI:
```ini
DATABASE_URL="postgresql://postgres:password@localhost:5432/hks_debrief?schema=public"
GEMINI_API_KEY="your_google_gemini_api_key_here"
```

*Note: If no Gemini API key is configured, the backend automatically serves static mock debrief templates for developer testing, ensuring the app starts up without crashing.*

### 2. Database Migrations & Presets Seeding

Execute Prisma migrations to spin up target database tables, and seed the preset scenarios:
```bash
# Compile prisma client
npm run db:generate

# Execute migration tables
npm run db:migrate

# Seed template scenario rows
npm run db:seed
```

### 3. Launching Server Services

Install dependencies and start the Express server in dev mode:
```bash
npm install
npm run dev
```
The server will run on `http://localhost:5000`.

### 4. Launching Frontend Portal

In a new terminal window, spin up the React dev server:
```bash
cd frontend
npm install
npm run dev
```
The client portal will run on `http://localhost:5173`.

---

## 🧪 Running Automated Tests

Run Jest unit and integration tests:
```bash
cd backend
npm run test
```
*Note: Test files use Prisma mock stubs to allow the test suite to execute and pass 100% locally even without active database connections.*
