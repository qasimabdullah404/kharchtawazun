# 💰 Kharch Tawazun

**Spend with balance.** Kharch Tawazun is a simple budget tracker that shows where your money goes and how much you have left this month.

## ✨ What you can do

- Set a monthly budget in PKR, starting from any date
- Add, edit and delete expenses
- Use ready-made categories or create your own
- See what's left, what you've spent and the breakdown by category
- Look back at previous months
- Delete your account and data whenever you like

## 🛠️ Built with

React (Vite) · Node.js · Express · MongoDB · JWT in httpOnly cookies · Cloudflare Turnstile · Docker Compose

## 🚀 Quick start with Docker

You'll need Docker with the Compose plugin.

```bash
printf 'MONGO_PASSWORD=%s\nJWT_SECRET=%s\nNODE_ENV=development\nTURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA\n' \
  "$(openssl rand -hex 24)" "$(openssl rand -hex 32)" > .env

docker compose up -d --build
```

Then open http://localhost:8080 and create an account. 🎉

The Turnstile key above is Cloudflare's **test key**, so use real keys in production.

## 💻 Run it without Docker

Start MongoDB:

```bash
docker run -d --name budget-mongo -p 127.0.0.1:27017:27017 -v budget-data:/data/db mongo:8
```

Start the API:

```bash
cd server
npm install
cp .env.example .env   # add JWT_SECRET and TURNSTILE_SECRET_KEY
npm run dev
```

In a second terminal, start the frontend:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## 📁 Project layout

```
client/        React app, served by Nginx in Docker
server/        Express API
compose.yaml   Runs web, API and MongoDB together
```

## 🔌 API at a glance

| Route | Purpose |
|---|---|
| `/api/auth` | Register, log in, log out, account |
| `/api/budget` | Monthly budget |
| `/api/categories` | Default and custom categories |
| `/api/expenses` | Your expenses |
| `/api/summary` | Totals for each month |

## 🗺️ Coming later

- Password reset and email verification
- More currencies
- Production deployment, CI/CD and monitoring

## 🤝 Feedback

Found a bug or have an idea? Open an issue. We'd love to hear from you!
