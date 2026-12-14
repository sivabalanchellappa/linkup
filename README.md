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
The supplied official logo is stored at `client/public/linkup-logo.png`; use `/linkup-logo.png` in the frontend.
