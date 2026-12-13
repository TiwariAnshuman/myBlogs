# myBlogs

Personal blogging site with a React/Vite frontend and an Express/MongoDB API.

## Local development

Requirements: Node.js 22.12+ (or 20.19+), npm, and a local MongoDB
installation with `mongod` on `PATH`.

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` to a local
   database. Set `JWT_SECRET` to a unique random value of at least 32 bytes.
2. In one terminal:

   ```powershell
   cd backend
   npm run mongo:local
   ```

   The runner stores local MongoDB data under `backend/.local-data/` and uses
   `MONGO_LOCAL_PORT` (27017 by default).
3. In a second terminal, start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```
4. Copy `frontend/.env.example` to `frontend/.env`, then start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

The local Vite configuration defaults to `http://localhost:5000/api`.
Cloudinary uploads require the three Cloudinary variables listed below.

## Render deployment

Keep the backend and frontend as separate Render services. Set secrets in each
service's Render environment settings; never put credentials in frontend
variables or commit `.env` files.

### Backend web service

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Use a MongoDB deployment reachable by Render (for example MongoDB Atlas).
  Configure its network access for the backend service's outbound IPs.
- Set these environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGO_URI` | MongoDB connection string for the deployed database |
| `JWT_SECRET` | Unique random value, at least 32 bytes |
| `CLIENT_ORIGIN` | Exact HTTPS frontend origin; multiple origins may be comma-separated |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Generate a JWT secret locally with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Optional authentication settings are `JWT_EXPIRES_IN` (defaults to `1d`) and
`COOKIE_NAME` (defaults to `admin_token`). Render supplies `PORT`; do not commit
or hardcode it. `MONGO_LOCAL_PORT` is only for the local MongoDB runner, and
`DEV_ADMIN_ID` is a legacy development setting and should not be set in
production.

When the frontend and API are on different registrable domains, set
`COOKIE_CROSS_SITE=true` and `API_ORIGIN` to the exact HTTPS API origin. The
backend also requires `CLIENT_ORIGIN` to contain HTTPS origins in this mode.
For services on different origins but the same site, keep
`COOKIE_CROSS_SITE=false` and configure the exact frontend origin in
`CLIENT_ORIGIN`.

### Frontend static site

- Root directory: `frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Set the build-time variable `VITE_API_URL` to the deployed API base URL,
  including `/api` (for example `https://<backend-host>/api`).

`VITE_API_URL` is public configuration, not a secret. Do not set any
`CLOUDINARY_*` variables on the frontend service. If direct navigation to
frontend routes returns 404, configure the Render static-site rewrite
`/*` → `/index.html` with status `200`.

### First deployment and verification

1. Deploy the backend and confirm `https://<backend-host>/api/health` responds.
2. Set `VITE_API_URL` and `CLIENT_ORIGIN` to the matching deployed service
   origins, then deploy the frontend.
3. If an admin account does not already exist, run `npm run create-admin` from
   the backend with the production `MONGO_URI` in a secured one-off shell. The
   script prompts for credentials; do not keep `ADMIN_PASSWORD` as a persistent
   service variable.
4. Sign in, upload an image from Image Management, and verify that the About,
   branding, and article images and social links appear on the public site.

The Cloudinary API secret is used only by the backend. Public settings return
safe image URLs and configured social links, never Cloudinary credentials.
