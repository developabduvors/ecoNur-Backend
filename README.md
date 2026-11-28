# Eco Nur — Backend

REST API for the [Eco Nur](https://www.econur.uz) carpet cleaning website. Serves the list of services, stores customer reviews and forwards new order requests to the admin via a Telegram bot.

**Frontend:** [ecoNur-Frontend](https://github.com/developabduvors/ecoNur-Frontend)

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/services` | List of services and prices |
| GET | `/api/services/:id` | Single service |
| GET / POST | `/api/reviews` | Read and submit customer reviews |
| POST | `/api/applications` | New order request → Telegram notification |

## Tech stack

Node.js · Express · Telegram Bot API

## Getting started

```bash
git clone https://github.com/developabduvors/ecoNur-Backend.git
cd ecoNur-Backend
npm install
cp .env.example .env   # fill in the values
npm run dev            # http://localhost:5000
```

Environment variables:

```
PORT=5000
FRONTEND_URL=http://localhost:3000
TELEGRAM_BOT_TOKEN=   # from @BotFather
TELEGRAM_CHAT_ID=     # admin chat id
```

CORS is restricted to the frontend origins (`localhost:3000`, `econur.uz`, `eco-nur.vercel.app` and `FRONTEND_URL`).
