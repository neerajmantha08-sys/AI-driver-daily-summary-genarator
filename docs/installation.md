# Local Installation & Setup Guide

This guide describes how to run the **AI Driver Daily Debrief Summary Generator** locally on your development system.

---

## Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **PostgreSQL** database instance (local or hosted, such as Supabase)

---

## 1. Environment Configurations

Navigate to the `backend` directory and configure the environment:
```bash
cd backend
cp .env.example .env
```

Open `.env` and set the following parameters:
- `PORT`: Server port (default is `5000`)
- `DATABASE_URL`: Your PostgreSQL connection string. 
  Example: `postgresql://postgres:password@localhost:5432/hks_debrief?schema=public`
- `GEMINI_API_KEY`: Obtain a Gemini API key from Google AI Studio and place it here.

---

## 2. Database Migrations & Seeding

Prisma ORM is used to manage database interactions. Run the migrations to establish the schemas, compile the client, and load templates:

```bash
# Generate the Prisma client
npm run db:generate

# Execute database migrations (creates generations, feedback, templates tables)
npm run db:migrate

# Seed 5 preset driver daily scenarios into the database
npm run db:seed
```

---

## 3. Launching Server Services

In the `backend` directory, launch the Node/Express server:
```bash
npm install
npm run dev
```
The backend API server will run at `http://localhost:5000`. You can test connection at `http://localhost:5000/health`.

---

## 4. Launching Frontend SPA Client

In a separate terminal window, navigate to the `frontend` directory and spin up the Vite dev server:
```bash
cd frontend
npm install
npm run dev
```
The React portal will run at `http://localhost:5173`. Open this URL in your web browser.
- Select a preset demo scenario.
- Submit the form to generate a structured AI summary debrief.
- Submit ratings and track analytics in the control board.
