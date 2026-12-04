# SkillFit deployment

SkillFit has two deployable parts: a Vite-built React frontend and a long-running
Express/Prisma API. The frontend calls the API under `/api`; in development,
Vite proxies that path to `http://localhost:5000` as configured in
[`frontend/vite.config.js`](./frontend/vite.config.js).

## Option 1: Vercel frontend + hosted Node backend

This is the recommended Vercel setup. Deploy the static frontend to Vercel and
run the existing Express API on a Node host such as Render, Railway, or a
managed VM. The backend entry point calls `app.listen()`, so it is a
long-running Node service and is **not a Vercel Function as-is**.

### Deploy the backend

Create a web service from this repository and configure:

- **Root directory:** `backend`
- **Build command:** `npm ci && npm run prisma:generate`
- **Start command:** `npm start`
- **Release/pre-deploy command:** `npm run db:migrate` (run migrations before
  sending traffic; use the provider's release command if available)

Set these backend environment variables in the provider dashboard:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | Let the host provide it; the API defaults to `5000` |
| `DATABASE_URL` | Production MySQL/TiDB URL targeting an app database such as `skillfit` |
| `JWT_SECRET` | A new, private, high-entropy secret |
| `JWT_EXPIRES_IN` | For example, `7d` |
| `CLIENT_ORIGIN` | The deployed Vercel origin, e.g. `https://skillfit-web.vercel.app` |

For a custom frontend domain, include it in `CLIENT_ORIGIN`; multiple allowed
origins are comma-separated. URL-encode special characters in the database
password. Keep database credentials and `JWT_SECRET` out of source control.
Do not use the protected `sys` database.

Once deployed, verify:

```text
https://YOUR-BACKEND-HOST/api/health
```

The response should report `"status":"ok"` and `"database":"connected"`.

### Deploy the frontend to Vercel

1. Import the repository in Vercel.
2. Set **Root Directory** to `frontend`.
3. Use Vite (or configure **Build Command** `npm run build` and **Output
   Directory** `dist`).
4. Add this frontend environment variable before building:

   ```text
   VITE_API_URL=https://YOUR-BACKEND-HOST/api
   ```

   Do not add a trailing slash. The frontend appends paths such as `/auth/login`
   to this base URL.
5. Deploy, then update the backend's `CLIENT_ORIGIN` to the exact Vercel
   production origin (and redeploy/restart the backend if required).
6. Test the home page, sign-in, and API-backed dashboard. After changing
   `VITE_API_URL`, trigger a new Vercel build; Vite embeds it at build time.

Use a separate production database from the demo database. Do not run
`npm run seed` or `npm run seed:reset` in production: the seed deliberately
blocks production to avoid installing predictable demo credentials.

### Production admin account

The application does not allow users to promote themselves to admin. Create a
production account using the normal registration flow, then grant its role
through a trusted, private database console or a one-time operator script:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-admin@example.com';
```

Use the exact email for the account you registered, verify one row was updated,
and keep that account's password private. Do not expose a public endpoint for
changing roles.

## Option 2: Frontend and backend on one server

For one VM or dedicated server, a simple production layout is:

- Nginx serves the compiled Vite files from `frontend/dist`.
- Nginx proxies `/api/` to the Express process on `127.0.0.1:5000`.
- Express connects to the MySQL/TiDB database using `backend/.env`.
- `systemd` or another process manager keeps the API running.

### Build and prepare

From the project directory:

```sh
cd backend
npm ci
npm run prisma:generate
npm run db:migrate
```

Create `backend/.env` on the server (do not commit it) with production values:

```dotenv
NODE_ENV=production
PORT=5000
DATABASE_URL="mysql://USER:URL_ENCODED_PASSWORD@DB_HOST:4000/skillfit?sslaccept=strict"
JWT_SECRET=REPLACE_WITH_A_PRIVATE_RANDOM_SECRET
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=https://your-domain.example
```

Build the frontend:

```sh
cd ../frontend
npm ci
npm run build
```

The default production API base is `/api`, so this same-origin setup does not
need `VITE_API_URL`.

### Nginx example

Adjust the domain and absolute frontend build path for your server:

```nginx
server {
    listen 80;
    server_name your-domain.example;
    root /opt/skillfit/frontend/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

The SPA fallback sends browser routes such as `/dashboard` and `/admin` back to
React Router. The `/api/` location must be proxied to Express, not served from
the frontend build directory. Add HTTPS with your server's TLS tooling (for
example, Certbot) before using real accounts.

Run the API from `backend/` with a process manager, for example:

```sh
npm start
```

For a persistent deployment, configure `systemd` or your process manager with
the backend directory as its working directory so `dotenv` loads
`backend/.env`. Bind the service behind Nginx, restart it after updates, and
check both `https://your-domain.example/api/health` and the browser UI.

## Frontend/backend connection reference

- Local development: Vite's `/api` proxy targets `http://localhost:5000`.
- Vercel frontend + separate API: set `VITE_API_URL` to the backend origin plus
  `/api`, and allow the Vercel origin in backend `CLIENT_ORIGIN`.
- Single server: leave `VITE_API_URL` unset, serve the SPA and reverse-proxy
  `/api/` to Express on the same origin.

Never put `DATABASE_URL` or `JWT_SECRET` in a `VITE_*` variable; Vite variables
are public in the built frontend.
