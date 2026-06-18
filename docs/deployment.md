# Production Deployment Guide

This guide details the procedures for deploying the **AI Driver Daily Debrief Summary Generator** application to production environments.

---

## 1. Database Setup (Supabase / Managed PostgreSQL)

Prisma ORM is configured for PostgreSQL in production.
1. Sign up / Log in to [Supabase](https://supabase.com/).
2. Create a new project named `HK Shipping Driver Debrief`.
3. Navigate to **Database Settings** and locate the **Connection String** (Transaction URI starting with `postgresql://`).
4. Ensure your connection string includes the proper credentials and schema parameters.
5. Save this URI to configure as `DATABASE_URL` during your backend service setup.

---

## 2. Backend Deployment (Render / Heroku)

Deploy the Express API server to a platform like Render:
1. Create a new **Web Service** on Render and connect it to your Git repository.
2. Configure the environment:
   - **Runtime**: `Node`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
3. Under **Environment Variables**, add:
   - `PORT`: `5000` (Render will map this port)
   - `DATABASE_URL`: *Your Supabase PostgreSQL URI*
   - `GEMINI_API_KEY`: *Your Google Gemini API Key*
4. Run migrations against your production database from your deployment workflow, or trigger them once:
   ```bash
   npx prisma migrate deploy --schema=../database/schema.prisma
   node ../database/seed.js
   ```
5. Deploy the service and retrieve the public domain URL (e.g. `https://hk-debrief-api.onrender.com`).

---

## 3. Frontend Deployment (Vercel / Netlify)

Deploy the static client-side React SPA to Vercel:
1. Create a new project on Vercel and import your Git repository.
2. Select the configuration parameters:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Under **Environment Variables**, configure:
   - `VITE_API_URL`: The full URL of your deployed Render service API endpoint (e.g. `https://hk-debrief-api.onrender.com/api`).
4. Click **Deploy**. Vercel will bundle the Vite React app and publish it.
