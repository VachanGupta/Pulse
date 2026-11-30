# Pulse Minimal

Pulse Minimal is a compact social media backend API built with **Node.js** and **MySQL**. It demonstrates secure authentication, relational database design, transactions, and a prioritized feed system.

## Tech Stack
* **Runtime:** Node.js (Express)
* **Database:** MySQL 8.0 (InnoDB)
* **Auth:** JWT (JSON Web Tokens) + bcrypt
* **Infrastructure:** Docker & Docker Compose

## Quick Start

**Prerequisites:** Docker and Docker Compose installed.

1.  **Create your local config** (dev defaults; change the secrets for anything shared):
    ```bash
    cp .env.example .env
    ```

2.  **Start the services:**
    ```bash
    docker-compose up --build
    ```
    *Wait until you see `[Pulse] Database connection: SUCCESS` in the terminal logs.*

3.  **Verify it's running:**
    ```bash
    curl http://127.0.0.1:8080/health
    # Output: {"status":"ok","database":"connected",...}
    ```

## One-Minute Demo Script

You can run these commands in your terminal to verify the entire system functionality.

**1. Register a User**
```bash
curl -X POST http://127.0.0.1:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com", "password": "securepassword123"}'

Copy the token from the response for the next steps.

2. Create a Post (with Hashtags) Replace YOUR_TOKEN with the token copied above.

curl -X POST http://127.0.0.1:8080/api/v1/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello world! Building this with #nodejs and #docker"}'

Expected: Post created with tags ["nodejs", "docker"].

curl -X GET http://127.0.0.1:8080/api/v1/feed \
  -H "Authorization: Bearer YOUR_TOKEN"


API Endpoints:
Method,Endpoint,Description,Protected
POST,/api/v1/auth/register,Create a new account,No
POST,/api/v1/auth/login,Login and get JWT,No
POST,/api/v1/posts,Create a post (auto-extract tags),Yes
GET,/api/v1/feed,Get recent posts (Followees first),Yes
POST,/api/v1/follow,Follow a user,Yes
POST,/api/v1/posts/:id/like,Like a post,Yes

Configuration
Environment variables are read from `.env` (copy `.env.example`); Docker Compose loads it automatically.

PORT: API listening port (default: 8080)

DB_HOST: Database container hostname

JWT_SECRET: Secret key for signing tokens