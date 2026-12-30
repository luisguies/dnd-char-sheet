# Deploy on a Linux server (SSH)

Example server: `root@154.53.46.51`, app directory: `~/dnd`

## 1. Copy the project to the server

From your PC (PowerShell), from the repo folder:

```powershell
scp -r "D:\Programming\D&D - Char Sheet\Server" root@154.53.46.51:~/dnd/
scp -r "D:\Programming\D&D - Char Sheet\Web" root@154.53.46.51:~/dnd/
scp "D:\Programming\D&D - Char Sheet\docker-compose.yml" root@154.53.46.51:~/dnd/
scp "D:\Programming\D&D - Char Sheet\.env.example" root@154.53.46.51:~/dnd/
```

Or use `git clone` on the server if the repo is on GitHub.

**Important:** Include `Server/package-lock.json` in what you upload (needed for `npm ci` in the server image).

## 2. Configure environment on the server

```bash
ssh root@154.53.46.51
cd ~/dnd
cp .env.example .env
nano .env   # set PUBLIC_URL, DISCORD_*, JWT_SECRET
```

Set `PUBLIC_URL` to how users reach the server, e.g. `http://154.53.46.51` (or `https://yourdomain.com` if you add TLS later).

## 3. Discord application

In the [Discord Developer Portal](https://discord.com/developers/applications), add this **Redirect URI**:

```text
http://154.53.46.51:4000/auth/discord/callback
```

(Use your real `PUBLIC_URL` and `API_PORT` from `.env`.)

## 4. Open firewall ports

Allow HTTP traffic to the API and web ports (default 4000 and 3000):

```bash
# UFW example
ufw allow 4000/tcp
ufw allow 3000/tcp
ufw reload
```

Also open these in your cloud provider’s security group / firewall if applicable.

## 5. Build and run

```bash
cd ~/dnd
docker compose up --build -d
docker compose ps
docker compose logs -f server   # Ctrl+C to stop following
```

## 6. Seed SRD spells (once)

```bash
docker compose exec server npm run seed
```

## 7. Use the app

- **DM dashboard:** `http://154.53.46.51:3000` → Log in with Discord  
- **API health:** `http://154.53.46.51:4000/health`  
- **Mobile:** point the app at `http://154.53.46.51:4000` (`API_BASE_URL` / dart-define)

## Troubleshooting

| Problem | Fix |
|--------|-----|
| `npm ci` needs package-lock.json (Web) | Web image uses `npm install`; pull latest `Web/Dockerfile` |
| `npm ci` fails on Server | Ensure `Server/package-lock.json` exists on the server |
| Discord login redirects wrong | `PUBLIC_URL`, `APP_BASE_URL`, redirect URI in Discord must match |
| Browser can’t call API | Rebuild web after changing `PUBLIC_URL` (`docker compose up --build -d web`) |
| CORS errors | Set `WEB_ORIGIN` to exact web URL (see docker-compose) |

## Update after code changes

```bash
cd ~/dnd
git pull   # if using git
docker compose up --build -d
```
