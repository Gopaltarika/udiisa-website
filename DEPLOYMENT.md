# UDIISA Production Deployment (No-Issue Checklist)

This guide deploys:
- Website: `webfrontend` (SEO-ready Vite build)
- Admin panel: `admin`
- API: `backend` (Node + MongoDB)

## GitHub Actions CI/CD (VPS)

On every push to `main` (and via **Actions → Deploy to VPS → Run workflow**), GitHub SSH's into the VPS and runs `deploy.sh`.

Vercel Git deploys are turned off from this repo (`vercel.json`). Disconnect the three Vercel projects in the Vercel dashboard as well (they stay linked until an owner clicks Disconnect):
- `udiisa-website`
- `udiisa-website-2oup`
- `udiisa-website-x36s`

### GitHub secrets

Repo → **Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Value |
|---|---|
| `VPS_HOST` | `76.13.244.2` |
| `VPS_PORT` | `2222` |
| `VPS_USER` | `root` |
| `VPS_SSH_KEY` | Full **private** key (`-----BEGIN OPENSSH PRIVATE KEY-----` … `-----END OPENSSH PRIVATE KEY-----`) |
| `VPS_SSH_FINGERPRINT` | `SHA256:GmM/7cS8nKIJ2OLvJO7QkYgBTo8hFczgvMRPk/dWZAA` |

`VPS_SSH_KEY` is the only secret that is truly confidential. Host / port / user are listed so they can be rotated without editing the workflow.

### Deploy SSH key (one-time)

On your Mac:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/udiisa_deploy -C "github-actions-udiisa" -N ""
pbcopy < ~/.ssh/udiisa_deploy
```

Paste that private key into `VPS_SSH_KEY`. Then install the **public** key on the VPS:

```bash
ssh -p 2222 root@76.13.244.2 "mkdir -p ~/.ssh && chmod 700 ~/.ssh && echo '$(cat ~/.ssh/udiisa_deploy.pub)' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Open **port 2222** for GitHub-hosted runners (or at least do not IP-restrict SSH to only your home IP), otherwise the Action will hang on connect.

Server env files stay on the VPS and are not in GitHub secrets: `backend/.env`, `webfrontend/.env.production`, `admin/.env.production`.

## 1) Domains and target architecture

Recommended:
- `https://udisports.in` -> website static files (`webfrontend/dist`)
- `https://admin.udisports.in` -> admin static files (`admin/dist`)
- `https://api.udisports.in` -> backend Node API

Alternative (current app supports this too):
- Keep API at `https://udisports.in/api` via reverse proxy.

## 2) Environment variables (mandatory)

### Backend (`backend/.env`)
Create `backend/.env` on the server with at least:

Required:
- `NODE_ENV=production`
- `PORT=5000` (or your server port)
- `MONGODB_URI=<your mongo uri>`
- `JWT_SECRET=<min 32 chars>`
- `CORS_ORIGINS=https://udisports.in,https://admin.udisports.in`
- `FRONTEND_URL=https://udisports.in`
- `ADMIN_URL=https://admin.udisports.in`

Email/Cloudinary variables are required for OTP and media.

### Web frontend (`webfrontend/.env.production`)
Create `webfrontend/.env.production` before `npm run build`, for example:
- if API on subdomain: `VITE_API_URL=https://api.udisports.in/api`
- if API behind same domain: `VITE_API_URL=https://udisports.in/api`

### Admin (`admin/.env.production`)
Create `admin/.env.production` before build, for example:
- `VITE_API_URL=https://api.udisports.in/api` (or same-domain `/api` endpoint)

## 3) Build commands

Run in each folder:

### Website
```bash
cd webfrontend
npm ci
npm run build
```

`npm run build` automatically does:
- sitemap generation
- static SEO route pages generation
- SEO build verification

### Admin
```bash
cd admin
npm ci
npm run build
```

### Backend
```bash
cd backend
npm ci
npm run start
```

Use process manager for production:
```bash
pm2 start server.js --name udiisa-api
pm2 save
```

## 4) Web server routing rules

### Website static hosting
Deploy complete `webfrontend/dist` as site root.

Included files already handle SPA routing:
- `.htaccess` (Apache)
- `_redirects` (Netlify)

Also includes canonical redirect:
- `/Contribute-now` -> `/donate-now` (301)

### Nginx reverse proxy example
```nginx
server {
  server_name udisports.in;
  root /var/www/udisports/webfrontend/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:5000/api/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Admin domain:
```nginx
server {
  server_name admin.udisports.in;
  root /var/www/udisports/admin/dist;
  index index.html;
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

## 5) Final smoke tests

- Website navigation and hard refresh on inner routes works
- Admin login works
- API health endpoint works: `/api/health`
- Contact and OTP flows work

If all above pass, deployment is production-ready.
