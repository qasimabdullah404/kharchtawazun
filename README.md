# 💰 Kharch Tawazun

**Kharch mein tawazun, zindagi mein sukoon**

A simple and boring budget tracker that shows where your money goes and how much you have left this month.

🌐 **Live at [kharchtawazun.com](https://kharchtawazun.com)**

## ✨ What you can do

- Set a monthly budget in PKR, starting from any date
- Add, edit and delete expenses
- Use ready-made categories or create your own
- See what's left and your spending by category
- Look back at previous months
- Change your password, which logs out your other devices
- Delete your account and data whenever you like

## 🛠️ Built with

React (Vite) · Node.js · Express · MongoDB · JWT · Cloudflare Turnstile · Docker Compose · Nginx · Caddy

```
Internet → Caddy (HTTPS) → Nginx (React) → Express API → MongoDB
```

## 🚀 Run it locally

```bash
cp .env.example .env    # fill in MONGO_PASSWORD and JWT_SECRET
docker compose up -d --build
```

Open http://localhost:8080. The Turnstile keys in the example file are **test keys**.

## 🌍 Deploy to production

You'll need a Linux server with Docker, a domain pointing to it, ports 80 and 443 open, and real Turnstile keys.

1. Clone the repo on the server.
2. Create `.env` with `MONGO_PASSWORD`, `JWT_SECRET`, `TURNSTILE_SECRET_KEY` and `VITE_TURNSTILE_SITE_KEY`. Leave out `NODE_ENV`.
3. Put your domain in the `Caddyfile`.
4. Start everything:

```bash
docker compose -f compose.yaml -f compose.prod.yaml up -d --build
```

To update later, run `git pull` and then the same command.

## 💾 Backups

```bash
bash scripts/backup.sh
```

Backups are saved in `backups/` and kept for about two weeks. To run it daily, add this with `crontab -e`, using your own path:

```
0 2 * * * bash /home/deploy/kharchtawazun/scripts/backup.sh >> /home/deploy/backup.log 2>&1
```

Keep a copy off the server too.

## 🔑 Resetting a user's password

There's no email reset yet. An admin can create a temporary password on the server:

```bash
docker compose -f compose.yaml -f compose.prod.yaml exec api node src/scripts/resetPassword.js user@example.com
```

Send it only to the account's registered email, after confirming the request really came from them. They should change it under **Settings → Change password**.

## 📁 Project layout

```
ui/                 React app and Nginx config
server/             Express API and admin scripts
scripts/            Backup script
compose.yaml        Web, API and database
compose.prod.yaml   Adds HTTPS with Caddy
Caddyfile           Domain settings
```

## 🗺️ Coming later

- Password reset by email and email verification
- More currencies
- CI/CD and monitoring

## 🤝 Feedback

Found a bug or have an idea? Open an issue. We'd love to hear from you!
