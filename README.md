# LINKUP — University Networking Platform

A full-stack MCA project starter for a university community with one shared dashboard for Students, Professors and University Staff, plus a separate Admin portal and control dashboard.

## Stack
- React + Vite + TypeScript frontend
- Node.js + Express backend
- MongoDB + Mongoose
- JWT authentication and bcrypt password hashing

## Local setup
1. Install Node.js 20+ and npm 10+.
2. Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`, `JWT_SECRET`, and `ADMIN_INVITE_CODE`.
3. Run `npm install` from the repository root.
4. Run `npm run dev` and open `http://localhost:5173`.

The frontend is in `client/`; the API is in `server/` and listens on port 4000.

## Roles
- Student registration/sign-in uses registration number and password, with degree, year, college and department fields.
- Professor and Staff use official email and password; student-only fields are omitted.
- Admin has a separate `/admin` portal and invitation-based registration.

## Production notes
This repository is a project foundation, not a production-ready university service. Before launch, configure a real MongoDB database, strong secrets, exact CORS origins, HTTPS, identity verification against university records, email verification/password recovery, admin MFA, backups, audit logs and privacy notices. Never commit `.env` or admin invite secrets.

## Branding
The official LINKUP logo is stored at `client/public/linkup-logo.webp`; use `/linkup-logo.webp` consistently for the brand mark and favicon.


## Production deployment checklist

### Render API
The root `render.yaml` provisions the Node API from `server/`. Set these values in the Render service environment:
- `MONGODB_URI`: MongoDB Atlas connection string for the `linkup_university` database. URL-encode special characters in the database password.
- `JWT_SECRET`: a unique random secret of at least 32 characters (Render generates one from the Blueprint).
- `JWT_EXPIRES_IN`: normally `1d`.
- `CLIENT_ORIGIN`: comma-separated exact origins for every deployed frontend, including the user website and admin website if hosted separately. Do not add trailing slashes.
- `ADMIN_INVITE_CODE`: private first-admin invitation code. Keep it out of frontend settings and source control.

The Render health check is `/api/health`; it reports database connectivity and returns HTTP 503 when MongoDB is unavailable.

### Frontend
Set `VITE_API_URL` in the frontend hosting provider to the Render API URL ending in `/api`, for example `https://your-api.onrender.com/api`. Redeploy the frontend after changing it. The user experience is served at `/` and the administrator portal at `/admin` on the same frontend deployment.

### First administrator
Create the first administrator once using `POST /api/auth/admin/signup` with the private `ADMIN_INVITE_CODE`. After that, first-admin registration is closed and administrators sign in at `/admin`.

### MongoDB Atlas network access
Allow connections from the Render service using the network-access policy appropriate for your Atlas plan and security requirements. Prefer a restricted, known outbound IP policy where supported; avoid leaving broad public access enabled longer than necessary. Never commit database credentials.
