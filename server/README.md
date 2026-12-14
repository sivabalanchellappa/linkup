# LINKUP API deployment

## MongoDB Atlas setup

1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas/register.
2. Create a project named `LINKUP-Production`.
3. Create an M0 free cluster in the Mumbai region if available.
4. Under Database Access, create a dedicated database user. Give it read/write access to the `linkup_university` database. Use a long, unique password and URL-encode special characters in the connection URI.
5. Under Network Access, allow the API host to connect. For Render's dynamic outbound addresses, the simplest compatible option is `0.0.0.0/0`; use a dedicated database user, a strong unique password, and TLS. For tighter network restrictions, use a hosting plan with static outbound IPs and allow only those IPs.
6. Choose Connect > Drivers > Node.js and copy the connection string. Replace the username/password placeholders and set the database path to `linkup_university`.

## Deploy the API to Render

1. Open https://render.com/deploy?repo=https://github.com/sivabalanchellappa/linkup-university-platform and sign in to Render.
2. Review the `linkup-api` service from the repository's `render.yaml` blueprint.
3. Set `MONGODB_URI` to the Atlas connection string.
4. Set `CLIENT_ORIGIN` to the exact comma-separated production origins for the LINKUP user and admin frontends (no trailing slash), for example `https://your-user-domain,https://your-admin-domain`.
5. Keep the generated `JWT_SECRET` and `ADMIN_INVITE_CODE` private. Do not put either value in frontend environment variables or commit them to Git.
6. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns JSON with status `ok`.

## Environment variables

- `MONGODB_URI`: Atlas driver URI with database `linkup_university`.
- `JWT_SECRET`: private random secret, at least 32 characters.
- `JWT_EXPIRES_IN`: token lifetime (default `1d`).
- `CLIENT_ORIGIN`: exact user and admin web origins, comma-separated.
- `ADMIN_INVITE_CODE`: private code required to register an admin.
- `PORT`: supplied by the hosting platform.

## Local development

Copy `.env.example` to `.env`, set the values, then run `npm install` and `npm run dev` from this directory. Never commit `.env`.
