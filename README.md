# Backend Project Setup

A production-ready Node.js + Express + TypeScript backend boilerplate demonstrating best practices for structure, error handling, database integration, and email services.

---

## 📚 Reference Materials

| Resource                                  | Link                                                                                                       |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| University Course Management System (ERD) | [View on Google Drive](https://drive.google.com/file/d/18s2hdoyCLfYnw9vXnzlGEAZBYbWjr9ut/view?usp=sharing) |
| Junction Table                            | [View on Google Drive](https://drive.google.com/file/d/1JEVBY9CVz47wJa07h_x4cGqO2U95aDZ9/view?usp=sharing) |
| Normal Forms                              | [GeeksforGeeks – Normal Forms in DBMS](https://www.geeksforgeeks.org/dbms/normal-forms-in-dbms)            |

---

## 🧰 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express v5
- **Language:** TypeScript
- **ORM:** Prisma v7
- **Database:** PostgreSQL (via Neon / `pg` driver)
- **Validation:** Zod
- **Email:** Nodemailer
- **Package Manager:** pnpm

---

## 📁 Project Structure

```
src/
├── config/
│   ├── env.ts              # Exports typed env variables
│   ├── env.validate.ts     # Zod schema for env validation
│   └── mail.ts             # Nodemailer transporter config
├── lib/
│   └── prisma.ts           # Prisma client + DB connection
├── middlewares/
│   ├── globarErrorHandler.ts  # Global error handler
│   └── notFound.ts            # 404 handler
├── modules/
│   ├── auth/               # Auth module (login, register, CRUD)
│   │   ├── auth.controller.ts
│   │   ├── auth.route.ts
│   │   ├── auth.service.ts
│   │   └── auth.validation.ts
│   ├── user/               # User module (scaffold)
│   └── customer/           # Customer module (scaffold)
├── router/
│   └── routes.ts           # Central route registry
├── services/
│   └── email.service.ts    # Reusable sendEmail function
├── templates/
│   └── demoTemp.ts         # Email HTML template
├── utils/
│   ├── AppError.ts         # Custom error class
│   ├── ApiResponse.ts      # Standardized response helpers
│   └── catchAsync.ts       # Async error wrapper
├── app.ts                  # Express app setup
├── server.ts               # HTTP server + graceful shutdown
└── index.ts                # Entry point

prisma/
├── schema.prisma           # Prisma datasource + generator config
├── user.prisma             # Users model
├── product.prisma          # Products model
└── migrations/             # Migration history

sql/
├── init.sql                # Raw SQL initialization script
└── test.sql                # Raw SQL test queries
```

---

## 🏗️ Modular Pattern

The project follows a **feature-based modular structure**. Each domain (auth, user, customer) lives in its own folder under `src/modules/` and contains its own route, controller, service, and validation files. This keeps concerns separated and makes the codebase easy to scale.

```
src/modules/auth/
├── auth.route.ts       # Route definitions
├── auth.controller.ts  # Request/response handling
├── auth.service.ts     # Business logic
└── auth.validation.ts  # Zod input schemas
```

---

## 🔧 Core Utilities

### `AppError`

A custom error class that extends the native `Error`. It accepts a `statusCode` and a `message`, making it easy to throw structured HTTP errors anywhere in the codebase.

```ts
throw new AppError(404, 'User not found')
```

### `ApiResponse`

A utility for sending consistent JSON responses across all endpoints. It automatically includes the error stack trace in `development` mode.

```ts
// Success
ApiResponse.success(res, 200, 'User fetched successfully', data)

// Error
ApiResponse.error(res, 500, 'Something went wrong', error)
```

Response shape:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "User fetched successfully",
  "data": { ... }
}
```

### `catchAsync`

A higher-order function that wraps async route handlers. Any unhandled promise rejection is automatically forwarded to Express's `next()`, eliminating repetitive `try/catch` blocks.

```ts
const getUser = catchAsync(async (req, res) => {
  const user = await authService.getUser(req.body.id)
  ApiResponse.success(res, 200, 'user get successfully!', user)
})
```

---

## 🛡️ Error Handling

### Global Error Handler

Registered at the end of the Express middleware chain in `app.ts`. It catches all errors passed through `next(error)`, reads the `statusCode` from `AppError` instances (defaulting to `500`), and sends a formatted response through `ApiResponse.error`.

```ts
// src/middlewares/globarErrorHandler.ts
export const globalErrorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500
  const message = error.message || 'Something went wrong!'
  return ApiResponse.error(res, statusCode, message, error)
}
```

### Error Stack in Development

`ApiResponse.error` conditionally includes the `stack` trace in the response body when `NODE_ENV=development`, helping with debugging without leaking internals in production.

### Not Found Handler

A middleware placed before the global error handler to catch requests that don't match any registered route.

```ts
// src/middlewares/notFound.ts
const notFound = (req, res) => {
  res.status(400).json({
    success: false,
    message: 'API Not Found',
    error: { path: req.originalUrl, message: 'Your requested path is not found' },
  })
}
```

---

## ⚡ Graceful Shutdown

Handled in `src/server.ts`. The server listens for OS signals and unexpected errors, then gracefully closes the HTTP server before exiting. This ensures in-flight requests are completed and resources are freed properly.

| Signal               | Description                                          |
| -------------------- | ---------------------------------------------------- |
| `SIGTERM`            | Sent by process managers (e.g., Docker, PM2) on stop |
| `SIGINT`             | Sent on `Ctrl+C`                                     |
| `uncaughtException`  | Synchronous errors that bubble up unhandled          |
| `unhandledRejection` | Promise rejections with no `.catch()`                |

```ts
process.on('SIGTERM', () => {
  server.close(() => {
    console.log('sigterm gracefully shutdown!')
    process.exit(0)
  })
})
```

---

## 🔐 Environment Validation

All environment variables are validated at startup using a **Zod schema** in `src/config/env.validate.ts`. If any required variable is missing or invalid, the process exits immediately with a descriptive error — preventing silent failures at runtime.

```ts
const envSchema = z.object({
  PORT: z.string(),
  NODE_ENV: z.string(),
  DATABASE_URL: z.string(),
  SMPT_USER: z.email(),
  SMTP_PASS: z.string(),
  SMTP_HOST: z.string(),
  SMTP_PORT: z.string(),
  SMTP_FROM: z.string(),
})
```

Validated variables are re-exported as a typed `env` object from `src/config/env.ts`, so you never access `process.env` directly in application code.

### `.env` Example

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@host/dbname

SMPT_USER=your@email.com
SMTP_PASS=yourpassword
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_FROM="Your Name <your@email.com>"
```

---

## 🗄️ PostgreSQL & ERD

The database is **PostgreSQL**, hosted on [Neon](https://neon.tech). The schema has two models with a one-to-many relationship:

```
Users (1) ──────── (*) products
```

| Users            | products               |
| ---------------- | ---------------------- |
| id (PK, uuid)    | id (PK, uuid)          |
| name             | userId (FK → Users.id) |
| email (unique)   | name                   |
| phone (nullable) | slug (unique)          |
| password         | price                  |
| bio (nullable)   | category               |
|                  | description            |

Raw SQL scripts for table creation and testing are available in the `sql/` directory.

---

## 🔷 Prisma Setup

Prisma is configured to use the PostgreSQL driver adapter (`@prisma/adapter-pg`) for a native `pg`-based connection.

**`prisma/schema.prisma`** — defines the datasource and generator:

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}
```

Models are split across separate files (`user.prisma`, `product.prisma`) and referenced via `prisma-config.ts`.

**Common Prisma CLI commands:**

```bash
# Generate Prisma client
pnpm prisma generate

# Create and apply a new migration
pnpm prisma migrate dev --name <migration_name>

# Open Prisma Studio (visual DB browser)
pnpm prisma studio
```

---

## 📝 Prisma CRUD Operations

CRUD is demonstrated through the `auth` module. The Prisma client is instantiated once in `src/lib/prisma.ts` and imported wherever needed.

```ts
// Create
await prisma.users.create({ data: { name, email, password } })

// Read
await prisma.users.findUnique({ where: { id } })

// Update
await prisma.users.update({ where: { id }, data: { ...updateData } })

// Delete
await prisma.users.delete({ where: { id } })
```

---

## 📧 Nodemailer

Email sending is abstracted into a reusable `sendEmail` service at `src/services/email.service.ts`. The Nodemailer transporter is configured from validated environment variables.

```ts
await sendEmail({
  to: 'recipient@example.com',
  subject: 'Welcome!',
  html: '<h1>Hello!</h1>',
})
```

The transporter is verified during server startup — if the SMTP credentials are invalid, a warning is logged without crashing the server.

---

## 🚀 Getting Started

**1. Install dependencies**

```bash
pnpm install
```

**2. Set up environment variables**

```bash
cp .env.example .env
# Fill in your DATABASE_URL and SMTP credentials
```

**3. Run database migrations**

```bash
pnpm prisma migrate dev --name init
```

**4. Generate Prisma client**

```bash
pnpm prisma generate
```

**5. Start the development server**

```bash
pnpm dev
```

The server starts on the port defined in your `.env` file (default: `5000`).

---

## 📡 API Endpoints

Base URL: `/api/v1`

| Method | Endpoint          | Description         |
| ------ | ----------------- | ------------------- |
| POST   | `/auth/register`  | Register a new user |
| POST   | `/auth/login`     | Login a user        |
| GET    | `/auth/user`      | Get a user by ID    |
| PATCH  | `/auth/user`      | Update a user       |
| DELETE | `/auth/user`      | Delete a user       |
| POST   | `/auth/send-mail` | Send a test email   |


                                                                                      *** Redis Explanation ***
# Part 1 — Redis: একদম Beginner-Friendly, Repo ধরে শেখানো

এই part-এ আমি শুধু “Redis কী” শেখাব না। আমরা **এই repo-তে Redis কেন ঢুকেছে, কোথা থেকে start হচ্ছে, কোন file-এর পরে কোন file execute হচ্ছে, প্রতিটা function কেন লেখা হয়েছে, আর কোথায় code আরও ভালো করা যেত**—সব দেখব।

পুরো flow মাথায় রাখার জন্য শুরুতেই এই diagramটা মনে রাখো:

```text
Client / Frontend
       │
       ▼
   Express Route
       │
       ▼
   Controller
       │
       ▼
    Service
       │
       ▼
  Redis Client
       │
       ▼
     Redis
```

কিন্তু এই project-এ Redis শুধু এই একটা কাজ করছে না।

```text
                    ┌──────────────┐
                    │    Redis     │
                    └──────┬───────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ▼                ▼                ▼
      Basic CRUD        User Cache        OTP
          │                │                │
          │                │                └── Email
          │                │
          │                └── PostgreSQL
          │
          └── Testing / Learning

                           │
                           ▼
                      BullMQ Queue
                           │
                           ▼
                     Email Worker
```

---

# 1. প্রথমে Redis আসলে কী?

খুব সহজভাবে:

**Redis হলো খুব fast in-memory data store।**

মানে সাধারণ PostgreSQL-এর মতো data disk/database structure-এ রাখার বদলে Redis মূলত RAM-এ data রাখে।

তাই Redis সাধারণত ব্যবহার করা হয়:

* cache
* OTP
* session
* rate limiting
* temporary data
* queue
* pub/sub
* distributed locking

এই repo-তে Redis-এর তিনটা meaningful use আছে:

### 1. Basic Redis operation

```text
set
get
delete
exists
```

এগুলো শেখানোর জন্য।

### 2. User caching

```text
PostgreSQL → Redis → Frontend
```

একই user list বারবার database থেকে আনার বদলে Redis থেকে নেওয়া হচ্ছে।

### 3. OTP

```text
Generate OTP
    ↓
Hash
    ↓
Redis-এ store
    ↓
Email
    ↓
User OTP পাঠাবে
    ↓
Redis থেকে hash বের হবে
    ↓
Compare
    ↓
Delete
```

এটাই আসল practical Redis use-case।

---

# 2. Project-এ Redis কোথা থেকে শুরু হয়েছে?

প্রথমে `package.json` দেখো।

এখানে:

```json
"redis": "^6.2.1"
```

আছে।

এটার মানে project-এ official Node Redis client ব্যবহার করা হয়েছে।

এটা দিয়ে Node.js application Redis server-এর সাথে communicate করবে।

---

# 3. Redis environment variable কোথায়?

দেখো:

```ts
// src/config/env.ts

export const env = {
  ...
  redisURL: envVariables.REDIS_URL,
  ...
};
```

এখানে project বলছে:

> Redis-এর URL environment variable থেকে আসবে।

সাধারণত `.env`-তে এরকম কিছু থাকতে পারে:

```env
REDIS_URL=redis://localhost:6379
```

এখানে:

```text
redis://
```

মানে Redis protocol

```text
localhost
```

মানে Redis local machine-এ

```text
6379
```

মানে Redis-এর default port।

---

# 4. `src/lib/redis.ts` — আসল Redis connection

এখন সবচেয়ে important file:

```text
src/lib/redis.ts
```

Code:

```ts
import { createClient } from "redis";
import { env } from "../config/env.js";

export const redisClient = createClient({
  url: env.redisURL,
});
```

এখানে কী হচ্ছে?

## Step 1

```ts
createClient
```

Node.js-এর Redis package থেকে client তৈরি করা হচ্ছে।

ভাবো:

```text
Node.js
   │
   │ createClient()
   ▼
Redis Client
```

এই client-টাই পরে:

```ts
redisClient.set()
redisClient.get()
redisClient.del()
redisClient.exists()
```

ইত্যাদি চালাবে।

---

# 5. Redis connection events

তারপর:

```ts
redisClient.on("connect", () => {
  console.log("redis connected");
});
```

এর মানে Redis-এর সাথে connection তৈরি হলে message দেখাবে।

---

এরপর:

```ts
redisClient.on("error", (err) => {
  console.log("Redis error: ", err);
});
```

Redis connection-এ error হলে সেটা console-এ দেখাবে।

---

আর:

```ts
redisClient.on("ready", () => {
  console.log("Redis ready");
});
```

মানে Redis client পুরোপুরি command নেওয়ার জন্য ready।

Beginner হিসেবে মনে রাখো:

```text
connect
   ↓
connection তৈরি

ready
   ↓
Redis use করার জন্য ready
```

---

# 6. `connectRedis()` কেন?

```ts
export const connectRedis = async () => {
  await redisClient.connect();
};
```

এখানে একটা function বানানো হয়েছে:

```ts
connectRedis()
```

এটা call করলেই Redis-এর সাথে actual connection তৈরি হবে।

এটা আলাদা function বানানোর কারণ কী?

কারণ `server.ts` থেকে সহজে:

```ts
await connectRedis();
```

লিখে Redis চালু করা যায়।

---

# 7. `disconnectRedis()` কেন?

```ts
export const disconnectRedis = async () => {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
};
```

এটা graceful shutdown-এর জন্য।

মানে server বন্ধ হওয়ার আগে Redis connection-টাও properly close করা যাবে।

তবে একটা important observation:

**বর্তমান `server.ts`-এ `disconnectRedis()` ব্যবহার করা হয়নি।**

মানে function আছে, কিন্তু shutdown flow-তে Redis close করা explicitly করা হয়নি।

Better production implementation-এ এটা shutdown-এর সময় use করা উচিত।

---

# 8. Server startup-এ Redis কোথায় connect হচ্ছে?

এখন:

```text
src/server.ts
```

দেখো:

```ts
import { connectRedis } from './lib/redis.js'
```

তারপর:

```ts
const bootstrap = async () => {
  try {
    connectDatabase()
    await connectRedis()
```

এখানে খুব important।

Server start হওয়ার সময়:

```text
bootstrap()
   ↓
connectDatabase()
   ↓
connectRedis()
   ↓
Express server listen
```

অর্থাৎ Redis connection server startup-এর অংশ।

---

# 9. এখানে একটা ছোট improvement

এখানে:

```ts
connectDatabase()
await connectRedis()
```

`connectDatabase()`-এর সামনে `await` নেই।

যদি `connectDatabase()` async হয়, তাহলে better:

```ts
await connectDatabase();
await connectRedis();
```

এতে startup sequence predictable হয়।

---

# 10. এখন Redis module

Project structure:

```text
src/
└── modules/
    └── redis/
        ├── redis.controller.ts
        ├── redis.route.ts
        └── redis.service.ts
```

এখানে আমরা classic backend architecture দেখছি:

```text
Route
  ↓
Controller
  ↓
Service
  ↓
Redis
```

এটা frontend team-এর জন্য খুব important pattern।

---

# 11. `redis.route.ts`

Code:

```ts
router.post("/set", redisController.setValue);

router.get("/get/:key", redisController.getValue);

router.delete("/delete/:key", redisController.deleteValue);

router.post("/dataTypes", redisController.dataTypes);
```

তার মানে Redis-এর জন্য 4টা API আছে।

### Set

```http
POST /api/v1/redis/set
```

### Get

```http
GET /api/v1/redis/get/:key
```

### Delete

```http
DELETE /api/v1/redis/delete/:key
```

### Data Types

```http
POST /api/v1/redis/dataTypes
```

কিন্তু `/api/v1` কোথা থেকে এলো?

---

# 12. Root router

`src/router/routes.ts`

```ts
{
  path: "/redis",
  router: redisRouter,
}
```

মানে:

```text
/redis
```

Redis router-এর সাথে attach হয়েছে।

তার আগে `app.ts`:

```ts
app.use("/api/v1", router);
```

তাই final endpoint:

```text
/api/v1
   +
/redis
   +
/set
```

=

```text
/api/v1/redis/set
```

এই conceptটা frontend team-এর জন্য খুব important।

---

# 13. Request flow — প্রথম example

Frontend যদি request পাঠায়:

```http
POST /api/v1/redis/set
```

তাহলে flow:

```text
Frontend
   ↓
POST /api/v1/redis/set
   ↓
app.ts
   ↓
router/routes.ts
   ↓
redis.route.ts
   ↓
redisController.setValue
   ↓
redisService.setValue
   ↓
redisClient.set()
   ↓
Redis
```

এটাই পুরো flow।

---

# 14. Controller কী করে?

`redis.controller.ts`

```ts
const setValue = catchAsync(
  async (req, res, next) => {
    const result = await redisService.setValue(req.body);

    ApiResponse.success(
      res,
      200,
      "Redis value set successfully",
      result
    );
  },
);
```

Controller-এর দায়িত্ব:

**HTTP request handle করা।**

এখানে:

```ts
req.body
```

থেকে data নেওয়া হচ্ছে।

তারপর:

```ts
redisService.setValue()
```

call করছে।

শেষে:

```ts
ApiResponse.success()
```

দিয়ে response পাঠাচ্ছে।

---

# 15. Controller নিজে Redis command কেন করছে না?

কেউ চাইলে এমনও লিখতে পারত:

```ts
redisClient.set(...)
```

controller-এর মধ্যেই।

কিন্তু সেটা করা হয়নি।

কারণ architecture:

```text
Controller
   ↓
Business Logic
   ↓
Service
```

এটা cleaner।

Controller-এর কাজ:

```text
request নেওয়া
response দেওয়া
```

Service-এর কাজ:

```text
actual logic
```

---

# 16. `setValue()` service

এখন আসল code:

```ts
interface SetValuePayload {
  key: string;
  value: string;
  ttl?: number;
}
```

এখানে TypeScript বলে দিচ্ছে:

একটা object আসবে:

```json
{
  "key": "name",
  "value": "Arafat",
  "ttl": 60
}
```

এখানে:

```text
key → string
value → string
ttl → optional number
```

---

# 17. Redis SET operation

```ts
const setValue = async ({ key, value, ttl }: SetValuePayload) => {
```

এখানে object destructuring হচ্ছে।

মানে:

```ts
data.key
data.value
data.ttl
```

লেখার বদলে সরাসরি:

```ts
key
value
ttl
```

ব্যবহার করা হচ্ছে।

---

# 18. TTL কী?

TTL = **Time To Live**

মানে একটা Redis data কতক্ষণ বেঁচে থাকবে।

ধরো:

```text
key = user:1
TTL = 60 seconds
```

60 second পরে Redis নিজে data delete করে দেবে।

এটা Redis-এর সবচেয়ে useful features-এর একটা।

---

# 19. TTL সহ SET

Code:

```ts
if (ttl) {
  await redisClient.set(key, value, { EX: ttl });
}
```

ধরো request:

```json
{
  "key": "name",
  "value": "Arafat",
  "ttl": 60
}
```

তাহলে প্রায় conceptually:

```text
SET name Arafat EX 60
```

মানে:

```text
name = Arafat
```

এবং:

```text
60 seconds পরে expire
```

---

# 20. TTL না থাকলে

```ts
else {
  await redisClient.set(key, value);
}
```

তাহলে data set হবে কিন্তু expiry থাকবে না।

---

# 21. Remaining TTL কেন নিচ্ছে?

তারপর:

```ts
const remainingTTL = await redisClient.ttl(key);
```

এটা Redis-কে জিজ্ঞেস করছে:

> এই key-এর আর কত second বাকি?

তারপর:

```ts
return {
  key,
  value,
  ttl: remainingTTL,
};
```

Frontend-কে সুন্দর result পাঠানো হচ্ছে।

---

# 22. Set API example

Request:

```json
{
  "key": "course",
  "value": "Redis",
  "ttl": 120
}
```

Response conceptually:

```json
{
  "key": "course",
  "value": "Redis",
  "ttl": 120
}
```

কিছুক্ষণ পরে আবার GET করলে TTL হতে পারে:

```json
{
  "key": "course",
  "value": "Redis",
  "ttl": 97
}
```

---

# 23. GET

Service:

```ts
const getValue = async (key: string) => {
  const value = await redisClient.get(key);
  const ttl = await redisClient.ttl(key);

  return {
    key,
    value,
    ttl,
  };
};
```

এখানে:

```ts
redisClient.get(key)
```

দিয়ে value আনা হচ্ছে।

তারপর:

```ts
redisClient.ttl(key)
```

দিয়ে expiry time দেখা হচ্ছে।

---

# 24. DELETE

```ts
const deleteValue = async (key: string) => {
  const result = await redisClient.del(key);

  return {
    key,
    deleted: result === 1,
  };
};
```

এখানে:

```ts
redisClient.del(key)
```

key delete করে।

Redis `1` return করলে মানে একটা key delete হয়েছে।

তাই:

```ts
result === 1
```

দিয়ে boolean বানানো হয়েছে।

---

# 25. EXISTS

```ts
const existsValue = async (key: string) => {
  const result = await redisClient.exists(key);

  return {
    key,
    exists: result === 1,
  };
};
```

এটা basically:

> key আছে কি না?

চেক করে।

কিন্তু লক্ষ করো:

**`existsValue` service-এ আছে, কিন্তু controller এবং route-এ expose করা হয়নি।**

অর্থাৎ function আছে কিন্তু API নেই।

এটা unfinished implementation-এর example।

---

# 26. Redis Data Types

এখন project-এর educational অংশ।

```ts
const dataTypes = async () => {
```

এখানে Redis-এর তিনটা data type দেখানো হয়েছে।

---

## String

```ts
await redisClient.set(
  "course:name",
  "Redis Tutorial"
);
```

Redis String:

```text
course:name → Redis Tutorial
```

---

## Hash

```ts
await redisClient.hSet("course:1", {
  name: "Redis Tutorial",
  intructor: "Rise Together",
  price: "0 Taka",
});
```

এটা অনেকটা object-এর মতো।

Conceptually:

```text
course:1
 ├── name
 ├── instructor
 └── price
```

Redis Hash useful যখন একটা key-এর মধ্যে multiple fields রাখতে চাও।

---

## List

```ts
await redisClient.rPush("course:topics", [
  "Redis Fundamental",
  "Redis OTP",
  "Message Queue",
]);
```

এটা list।

Conceptually:

```text
course:topics

1. Redis Fundamental
2. Redis OTP
3. Message Queue
```

---

# 27. কিন্তু এখানে একটা bug/unfinished code আছে

এই অংশ:

```ts
const stringResult = redisClient.get("course:name");
```

এখানে `await` নেই।

ঠিক হওয়া উচিত:

```ts
const stringResult = await redisClient.get("course:name");
```

একই সমস্যা এখানে:

```ts
const hashedResult = redisClient.hGetAll("course:1");
```

Better:

```ts
const hashedResult = await redisClient.hGetAll("course:1");
```

এবং:

```ts
const listResult = redisClient.lRange("course:topics", 0, -1);
```

Better:

```ts
const listResult = await redisClient.lRange(
  "course:topics",
  0,
  -1
);
```

আরও important:

এই তিনটা result calculate করা হলেও function শেষে return করা হয়নি।

তাই:

```ts
dataTypes()
```

বর্তমানে useful response ফেরত দিচ্ছে না।

Better implementation:

```ts
return {
  stringResult,
  hashedResult,
  listResult,
};
```

---

# 28. এখন Redis-এর সবচেয়ে important অংশ: Cache

File:

```text
src/services/cache.service.ts
```

এখানে actual application-level caching তৈরি করা হয়েছে।

---

# 29. Cache কেন দরকার?

ধরো:

```text
Frontend
   ↓
GET /users
```

Database-এ:

```text
PostgreSQL
```

থেকে 10,000 বার query হলো।

যদি data frequently change না করে, তাহলে একই query বারবার database-এ দেওয়া unnecessary।

তাই:

```text
First request
   ↓
PostgreSQL
   ↓
Redis
```

পরের requests:

```text
Frontend
   ↓
Redis
```

এতে database load কমে।

---

# 30. `setCache`

```ts
const setCache = async (
  key: string,
  data: unknown,
  ttl: number = 60,
) => {
  await redisClient.set(
    key,
    JSON.stringify(data),
    {
      EX: ttl,
    },
  );
};
```

এখানে একটা important বিষয়।

Redis সাধারণভাবে application object store করার জন্য সরাসরি JavaScript object নেয় না।

তাই:

```ts
JSON.stringify(data)
```

করা হয়েছে।

ধরো:

```ts
[
  {
    id: "1",
    name: "Arafat"
  }
]
```

এটা string হয়ে যাবে:

```json
"[{\"id\":\"1\",\"name\":\"Arafat\"}]"
```

Redis-এ string store হবে।

---

# 31. GET Cache

```ts
const getCache = async (key: string) => {
  const cachedData = await redisClient.get(key);

  if (!cachedData) {
    return null;
  }

  return JSON.parse(cachedData);
};
```

এখানে reverse process হচ্ছে।

```text
Redis
  ↓
string
  ↓
JSON.parse()
  ↓
JavaScript object
```

---

# 32. Delete Cache

```ts
const deleteCache = async (key: string) => {
  await redisClient.del(key);
};
```

কোনো data update/delete হলে cache delete করা দরকার।

এটাকে বলে:

**Cache invalidation**

---

# 33. এখন আসল application example

`auth.service.ts`-এ:

```ts
const userCacheKey = "cache:user:all";
const userCacheTTL = 60;
```

অর্থাৎ পুরো user list-এর cache key:

```text
cache:user:all
```

এবং cache 60 seconds থাকবে।

---

# 34. `getUser()` শুরু

```ts
const getUser = async () => {
  const cachedUsers =
    await cacheService.getCache(userCacheKey);
```

প্রথমে database-এ যাওয়া হয়নি।

প্রথমে Redis check করা হয়েছে।

এটাই caching-এর মূল idea।

---

# 35. Cache Hit

```ts
if (cachedUsers) {
  console.log("Cached Hit");

  return {
    source: "From REDIS",
    users: cachedUsers,
  };
}
```

যদি Redis-এ data থাকে:

```text
Redis HIT
```

তাহলে database query করার দরকার নেই।

---

# 36. Cache Miss

যদি Redis-এ না থাকে:

```ts
console.log("Cached Miss");
```

তারপর:

```ts
const users = await prisma.users.findMany({
```

Database থেকে data নেওয়া হয়।

Flow:

```text
Redis?
  │
  ├── YES → return
  │
  └── NO
        ↓
    PostgreSQL
```

---

# 37. PostgreSQL → Redis

তারপর:

```ts
await cacheService.setCache(
  userCacheKey,
  users,
  userCacheTTL
);
```

মানে database থেকে পাওয়া data Redis-এ রাখা হচ্ছে।

Flow:

```text
PostgreSQL
    ↓
users
    ↓
Redis
```

---

# 38. Full cache flow

এটা frontend team-এর জন্য সবচেয়ে important diagram:

```text
             GET /users
                  │
                  ▼
          getUser() service
                  │
                  ▼
         Redis cache check
             /        \
            /          \
        HIT              MISS
         │                 │
         ▼                 ▼
      Redis            PostgreSQL
         │                 │
         │                 ▼
         │             users data
         │                 │
         │                 ▼
         │               Redis
         │                 │
         └────────┬────────┘
                  ▼
               Response
```

---

# 39. কেন `source` return করা হয়েছে?

Code:

```ts
return {
  source: "From REDIS",
  users: cachedUsers,
};
```

আর cache miss হলে:

```ts
return {
  source: "From Database",
  users: users,
};
```

এটা clearly বোঝার জন্য excellent debugging approach।

Frontend/teacher easily দেখতে পারে:

```text
From REDIS
```

না:

```text
From Database
```

---

# 40. কিন্তু এখানে একটা serious problem

ধরো তুমি user create করলে।

Database:

```text
A
B
C
```

Redis:

```text
A
B
```

এখন new user:

```text
D
```

database-এ গেল:

```text
A
B
C
D
```

কিন্তু Redis cache এখনও:

```text
A
B
C
```

থেকে যেতে পারে।

কারণ `userRegister()`-এ:

```ts
cacheService.deleteCache(...)
```

করা হয়নি।

একইভাবে:

```text
updateUser()
deleteUser()
```

এর পরও cache invalidate করা হয়নি।

---

# 41. Better approach

User create:

```text
DB create
   ↓
delete cache:user:all
```

User update:

```text
DB update
   ↓
delete cache:user:all
```

User delete:

```text
DB delete
   ↓
delete cache:user:all
```

এরপর next `getUser()`:

```text
Redis miss
   ↓
DB
   ↓
new data
   ↓
Redis
```

---

# 42. এখন OTP — Redis-এর সবচেয়ে practical implementation

File:

```text
src/modules/auth/otp.service.ts
```

এখানে Redis সত্যিকার অর্থে useful।

OTP-এর full process:

```text
User asks for OTP
       ↓
Generate OTP
       ↓
Hash OTP
       ↓
Store hash in Redis
       ↓
Send original OTP by email
       ↓
User submits OTP
       ↓
Read Redis
       ↓
Hash submitted OTP
       ↓
Compare
       ↓
Delete OTP
```

---

# 43. OTP TTL

```ts
const otpTTL = 120;
```

মানে:

```text
120 seconds
=
2 minutes
```

OTP 2 মিনিট পরে automatically expire করবে।

এটা Redis-এর জন্য perfect use-case।

কারণ OTP permanent database data না।

---

# 44. Email normalize কেন?

```ts
const normalizeEmail = (email: string) => {
  return email.trim().toLowerCase();
};
```

ধরো user একবার দিল:

```text
Test@Gmail.com
```

আর পরে:

```text
 test@gmail.com
```

দুইটাকে same identity হিসেবে treat করতে চাই।

তাই:

```text
trim()
+
toLowerCase()
```

---

# 45. OTP key

```ts
const getOTPKey = (email: string) => {
  return `otp: ${normalizeEmail(email)}`;
};
```

ধরো:

```text
email = user@gmail.com
```

তাহলে Redis key:

```text
otp: user@gmail.com
```

---

# 46. একটা ছোট naming issue

Current code:

```ts
`otp: ${normalizeEmail(email)}`
```

এখানে `otp:`-এর পরে space আছে।

মানে:

```text
otp: user@gmail.com
```

Better convention:

```ts
`otp:${normalizeEmail(email)}`
```

মানে:

```text
otp:user@gmail.com
```

Consistency-এর জন্য এটা cleaner।

---

# 47. OTP generate

Current code:

```ts
const generateOTPKey = () => {
  return Math.floor(
    100000 + Math.random() * 900000
  ).toString();
};
```

এটা 6-digit OTP বানায়।

Possible:

```text
123456
482931
905123
```

কিন্তু নাম:

```ts
generateOTPKey
```

এটা confusing।

এটা আসলে key generate করছে না।

Better নাম:

```ts
generateOTP()
```

---

# 48. Security improvement

Current implementation:

```ts
Math.random()
```

OTP-এর জন্য production-grade cryptographic randomness-এর তুলনায় weaker।

Better:

```ts
crypto.randomInt()
```

যেমন:

```ts
import { randomInt } from "node:crypto";

const generateOTP = () =>
  randomInt(100000, 1000000).toString();
```

এটা security-sensitive OTP generation-এর জন্য better approach।

---

# 49. OTP hash করা হচ্ছে কেন?

```ts
const hashOTPKey = (otp: string) => {
  return createHash("sha256")
    .update(otp)
    .digest("hex");
};
```

ধরো OTP:

```text
123456
```

Redis-এ সরাসরি:

```text
123456
```

store না করে hash:

```text
sha256(...)
```

store করা হচ্ছে।

তাহলে Redis leak হলেও attacker সরাসরি OTP plaintext পাবে না।

---

# 50. Send OTP flow

```ts
const sendOTPKey = async (email: string) => {
```

প্রথমে:

```ts
if (!email) {
  throw new AppError(...)
}
```

মানে email না থাকলে request reject।

---

তারপর:

```ts
const normalizedEmail = normalizeEmail(email);
```

---

তারপর:

```ts
const otp = generateOTPKey();
```

উদাহরণ:

```text
482913
```

---

তারপর:

```ts
const hashedOTP = hashOTPKey(otp);
```

---

তারপর:

```ts
const key = getOTPKey(normalizedEmail);
```

Result:

```text
otp:user@gmail.com
```

---

# 51. Redis-এ OTP save

সবচেয়ে important line:

```ts
await redisClient.set(key, hashedOTP, {
  EX: otpTTL,
});
```

এখানে:

```text
key   = otp:user@gmail.com
value = hashed OTP
TTL   = 120 sec
```

Redis structure conceptually:

```text
otp:user@gmail.com
        │
        ▼
   hashed OTP
        │
        ▼
    120 seconds
```

---

# 52. কিন্তু email-এ কী যাচ্ছে?

Redis-এ যাচ্ছে:

```text
hashed OTP
```

Email-এ যাচ্ছে:

```text
original OTP
```

Code:

```ts
await sendEmail({
  to: normalizedEmail,
  subject: "OTP Verification Code",
  html: otpTemp(otp, otpTTL),
});
```

এখানে `otp`, hashedOTP না।

এটা খুব important।

```text
Redis → hash
Email → plaintext OTP
```

---

# 53. Email fail হলে কী হচ্ছে?

খুব ভালো একটা logic আছে:

```ts
catch (error) {
  await redisClient.del(key);
  throw error;
}
```

মানে:

```text
OTP Redis-এ save
       ↓
Email send
       ↓
Email failed
       ↓
Redis OTP delete
```

কারণ email না গেলে OTP useless।

এটা code-এর একটা ভালো অংশ।

---

# 54. এখন Verify OTP

User frontend থেকে পাঠাবে:

```json
{
  "email": "user@gmail.com",
  "otp": "482913"
}
```

তারপর:

```ts
const storedOTP = await redisClient.get(key);
```

Redis থেকে hashed OTP নেওয়া হবে।

---

# 55. OTP expired হলে?

```ts
if (!storedOTP) {
  throw new AppError(
    status.NOT_FOUND,
    "OTP Not Found or Expired"
  );
}
```

যদি Redis TTL শেষ হয়ে যায়:

```text
key automatically gone
```

তাহলে:

```text
storedOTP = null
```

এবং OTP invalid/expired।

---

# 56. User-এর OTP hash করা

```ts
const hashedUserOTP = hashOTPKey(otp);
```

User পাঠিয়েছে:

```text
482913
```

এখন backend এটাকেও hash করছে।

---

# 57. Compare

```ts
if (storedOTP !== hashedUserOTP) {
  throw new AppError(
    status.BAD_REQUEST,
    "Inavalid OTP"
  );
}
```

মানে:

```text
Redis hash
     =
User OTP hash
     ?
```

হলে valid।

---

# 58. OTP one-time use

Valid হলে:

```ts
await redisClient.del(key);
```

এটা অত্যন্ত important।

কারণ OTP:

```text
one-time password
```

তাই successful verification-এর পরে delete।

Flow:

```text
OTP valid
   ↓
Delete Redis key
   ↓
OTP cannot be reused
```

---

# 59. OTP-এর পুরো flow একবার

```text
               FRONTEND
                  │
                  │ email
                  ▼
           sendOTP endpoint
                  │
                  ▼
           otpService
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
   Generate OTP         Hash OTP
        │                   │
        │                   ▼
        │                Redis
        │              hash + TTL
        │
        ▼
       Email
        │
        ▼
   User receives OTP
        │
        │ email + otp
        ▼
        verify endpoint
                  │
                  ▼
             Redis GET
                  │
                  ▼
        Hash submitted OTP
                  │
                  ▼
               Compare
             /         \
          wrong        correct
            │             │
            ▼             ▼
          Error        Redis DEL
                          │
                          ▼
                      Verified
```

এটাই Part 1-এর সবচেয়ে important flow।

---

# 60. Frontend team-এর দিক থেকে এটা কেমন?

Frontend developer-এর Redis implementation-এর ভিতরে ঢোকার দরকার নেই।

Frontend শুধু API use করবে।

### OTP send

```http
POST /api/v1/auth/send-otp
```

Body:

```json
{
  "email": "user@gmail.com"
}
```

Backend:

```text
Generate
→ Redis
→ Email
```

---

### OTP verify

```http
POST /api/v1/auth/verify-otp
```

Body:

```json
{
  "email": "user@gmail.com",
  "otp": "482913"
}
```

Backend:

```text
Redis
→ Compare
→ Delete
→ Success
```

Frontend-এর perspective:

```text
Send OTP
   ↓
Show OTP input
   ↓
Verify OTP
   ↓
Success
```

---

# 61. এখন Redis + BullMQ

এই project-এ Redis আরেক জায়গাতেও আছে।

Folder:

```text
src/queues/
```

এখানে:

```text
connection.ts
email.queue.ts
```

---

# 62. `connection.ts`

```ts
export const redisConnection = {
  url: env.redisURL,
};
```

এখানে BullMQ-কে বলা হচ্ছে:

> Redis কোথায় আছে?

অর্থাৎ:

```text
BullMQ
  ↓
same Redis server
```

---

# 63. Queue কী?

ভাবো user registration করার সময় email send করতে হবে।

একটা approach:

```text
API request
   ↓
send email
   ↓
response
```

তাহলে email server slow হলে API-ও slow হবে।

Queue approach:

```text
API request
   ↓
Add job to queue
   ↓
Response
```

তারপর background worker:

```text
Queue
  ↓
Worker
  ↓
Send email
```

---

# 64. Queue তৈরি

```ts
export const emailQueueu = new Queue(
  "email-queue",
  {
    connection: redisConnection,
  }
);
```

Queue-এর নাম:

```text
email-queue
```

---

# 65. Job add

```ts
await emailQueueu.add(
  "send-email",
  data
);
```

এখানে:

```text
Queue name
    ↓
email-queue

Job name
    ↓
send-email

Data
    ↓
to
subject
html
```

---

# 66. Worker

`src/workers/email.worker.ts`

```ts
export const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    await sendEmail(job.data);
  },
  {
    connection: redisConnection,
  },
);
```

এখানে worker:

```text
email-queue
```

listen করছে।

যখন job আসে:

```text
send-email
```

তখন:

```ts
sendEmail(job.data)
```

run করবে।

---

# 67. Queue architecture

```text
                  Redis
                    │
          ┌─────────┴─────────┐
          │                   │
          ▼                   ▼
      BullMQ Queue         OTP data
          │
          ▼
     email-queue
          │
          ▼
        Worker
          │
          ▼
      sendEmail()
```

অর্থাৎ এই project-এ Redis শুধু cache server না।

**Redis queue infrastructure-এর অংশও।**

---

# 68. কিন্তু queue implementation-এ একটা সমস্যা

`email.queue.ts`:

```ts
const addEmailJob = async (...) => {
  await emailQueueu.add(...)
};
```

Function define করা আছে।

কিন্তু:

```ts
export
```

করা হয়নি।

আর কোথাও এটা use-ও হচ্ছে না।

অর্থাৎ current repo-তে queue architecture পুরোপুরি wired হয়নি।

---

# 69. Worker-ও startup-এ disabled

`server.ts`-এ:

```ts
// import { emailWorker } from './workers/email.worker.js'
```

comment করা।

Shutdown-এর জায়গাতেও:

```ts
// await emailWorker.close()
```

commented।

মানে worker file আছে, কিন্তু server startup-এর সাথে currently active নয়।

এটা frontend team-এর জন্য বুঝতে হবে:

> শুধু `Worker` file তৈরি করলেই background processing হয় না; worker process-কে actually run করতে হবে।

---

# 70. Redis basic CRUD vs Real Application

এখন দুইটা জিনিস আলাদা করে দেখো।

### শেখানোর জন্য Redis API

```text
/set
/get
/delete
```

এগুলো beginner practice।

### Real application

```text
Cache
OTP
Queue
```

এগুলো production use-case।

Frontend team-কে বেশি focus করতে হবে দ্বিতীয় অংশে।

---

# 71. Current repo-এর Redis architecture

আমি এভাবে ধরতে বলব:

```text
                    Redis
                      │
       ┌──────────────┼──────────────┐
       │              │              │
       ▼              ▼              ▼
  Redis Module      Cache            OTP
       │              │              │
       │              │              └── Authentication
       │              │
       │              └── User list
       │
       └── Learning/Test APIs


                    Redis
                      │
                      ▼
                    BullMQ
                      │
                      ▼
                Email Worker
```

---

# 72. কোন file-এর কাজ কী?

এটা frontend team-কে মুখস্থ করার মতো করে দাও।

| File                                    | কাজ                            |
| --------------------------------------- | ------------------------------ |
| `src/config/env.ts`                     | Redis URL নেয়                  |
| `src/lib/redis.ts`                      | Redis client create + connect  |
| `src/server.ts`                         | server startup-এ Redis connect |
| `src/router/routes.ts`                  | `/redis` module register       |
| `src/modules/redis/redis.route.ts`      | Redis endpoints define         |
| `src/modules/redis/redis.controller.ts` | request/response handle        |
| `src/modules/redis/redis.service.ts`    | Redis operations               |
| `src/services/cache.service.ts`         | reusable cache logic           |
| `src/modules/auth/auth.service.ts`      | user caching ব্যবহার করে       |
| `src/modules/auth/otp.service.ts`       | OTP store/verify/delete        |
| `src/queues/connection.ts`              | BullMQ Redis connection        |
| `src/queues/email.queue.ts`             | email jobs queue               |
| `src/workers/email.worker.ts`           | queued email process           |

---

# 73. একটা important architecture lesson

এই project-এ Redis দুইভাবে use হয়েছে।

### Direct Redis

```ts
redisClient.set()
redisClient.get()
redisClient.del()
```

যেমন OTP।

### Abstraction দিয়ে Redis

```ts
cacheService.setCache()
cacheService.getCache()
```

যেমন user cache।

কোনটা better?

সাধারণ application code-এর জন্য দ্বিতীয়টা বেশি maintainable।

কারণ:

```text
Business Service
      ↓
Cache Service
      ↓
Redis
```

এতে business logic Redis implementation থেকে কিছুটা decouple হয়।

---

# 74. আরও better architecture

Current:

```text
auth.service.ts
      ↓
cache.service.ts
      ↓
redis
```

এটা ভালো।

কিন্তু OTP:

```text
otp.service.ts
      ↓
redisClient directly
```

এখানে abstraction নেই।

আরও consistent architecture চাইলে:

```text
otp.service.ts
      ↓
redis/cache abstraction
      ↓
redis
```

করা যেত।

তবে OTP-এর জন্য dedicated Redis service রাখাও perfectly reasonable।

---

# 75. Redis key naming convention

Current project-এ:

```text
cache:user:all
otp: user@gmail.com
course:name
course:1
course:topics
```

একটা ভালো convention:

```text
cache:user:all
otp:user@gmail.com
user:123
session:123
queue:email
```

Pattern:

```text
resource:identifier
```

যেমন:

```text
user:123
```

আর বিশেষ purpose হলে:

```text
cache:user:all
otp:user@gmail.com
```

---

# 76. TTL কোথায় খুব important?

### Cache

```text
60 seconds
```

### OTP

```text
120 seconds
```

### Session

ধরো:

```text
30 minutes
```

এভাবে business requirement অনুযায়ী TTL।

একটা important lesson:

> **Redis-এ সব data indefinite রাখা উচিত না।**

Temporary data হলে TTL দাও।

---

# 77. Current Redis code-এর biggest improvements

আমি frontend team-কে এই project থেকে এই lessons নিতে বলব।

### 1. `existsValue()` route-এ নেই

Service আছে:

```ts
existsValue()
```

কিন্তু controller/router expose করেনি।

Complete করতে হবে।

### 2. `dataTypes()` incomplete

`await` missing এবং return missing।

### 3. Redis disconnect ব্যবহার করা হয়নি

Shutdown-এর সময়:

```ts
await disconnectRedis();
```

use করা ভালো।

### 4. Cache invalidation missing

`userRegister`, `updateUser`, `deleteUser`-এর পরে:

```ts
await cacheService.deleteCache(userCacheKey);
```

দেওয়া উচিত।

### 5. OTP random generation improve করা উচিত

```text
Math.random()
```

এর বদলে:

```text
crypto.randomInt()
```

### 6. OTP key naming

Current:

```text
otp: user@gmail.com
```

Better:

```text
otp:user@gmail.com
```

### 7. Function naming

```ts
generateOTPKey()
```

এটা misleading।

Better:

```ts
generateOTP()
```

---

# 78. Beginner হিসেবে Redis-এর commandগুলো যেগুলো জানবে

এই repo দেখে তোমাদের minimum জানা উচিত:

```text
SET
GET
DEL
EXISTS
TTL
EXPIRE
HSET
HGET
HGETALL
RPUSH
LRANGE
```

আর cache/OTP-এর পরে gradually:

```text
SETEX
INCR
DECR
SADD
SMEMBERS
ZADD
ZRANGE
```

---

# 79. Redis শেখার সময় একটা mental model

PostgreSQL:

```text
Permanent structured data
```

Redis:

```text
Fast temporary / frequently accessed / shared state
```

তাই সব database Redis-এ নিয়ে যাওয়া যাবে—এমন না।

বরং:

```text
PostgreSQL = source of truth
Redis      = fast helper
```

এই project-এর user cache exactly এটা দেখাচ্ছে।

---

# 80. সবচেয়ে important concept: Redis কখন source of truth না

User caching-এর ক্ষেত্রে:

```text
PostgreSQL
    ↓
Source of Truth
```

Redis:

```text
Copy
```

তাই Redis delete হয়ে গেলেও:

```text
Database remains
```

এবং next request:

```text
Redis miss
   ↓
PostgreSQL
   ↓
Redis rebuild
```

এটাই cache-এর সৌন্দর্য।

---

# 81. OTP-এর ক্ষেত্রে ব্যাপারটা একটু আলাদা

OTP permanent database record না।

তাই এখানে:

```text
Redis
```

temporary state হিসেবে কাজ করছে।

```text
Generate
→ Redis
→ verify
→ delete
```

এজন্য Redis OTP-এর জন্য খুব suitable।

---

# 82. Frontend team-এর জন্য practical understanding

Frontend team-এর Redis নিয়ে এই ৫টা প্রশ্নের উত্তর জানা উচিত:

### “Redis কি frontend থেকে directly call করব?”

**না।**

Frontend:

```text
HTTP API
```

call করবে।

Backend:

```text
Redis
```

use করবে।

---

### “OTP কোথায় থাকে?”

এই project-এ:

```text
Redis
```

এবং hashed form-এ।

---

### “OTP কতক্ষণ থাকে?”

```text
120 seconds
```

---

### “User list বারবার কোথা থেকে আসছে?”

প্রথমবার:

```text
PostgreSQL
```

তারপর cache থাকলে:

```text
Redis
```

---

### “Redis down হলে কী হবে?”

এই project-এর current implementation-এ Redis connection fail হলে application-এর Redis-dependent features কাজ করবে না।

Production architecture-এ graceful degradation / fallback strategy design করা যেতে পারে—বিশেষ করে cache use-case-এর জন্য।

---

# 83. Part 1-এর পুরো project flow একসাথে

এটা final mental map হিসেবে রাখো:

```text
                         FRONTEND
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
            USERS          OTP       Other APIs
              │             │
              ▼             ▼
         auth.service    otp.service
              │             │
              ▼             ▼
        cache.service      Redis
              │
              ▼
            Redis
              │
              ▼
          PostgreSQL
```

আর queue side:

```text
Application
    │
    ▼
BullMQ
    │
    ▼
Redis
    │
    ▼
Email Queue
    │
    ▼
Worker
    │
    ▼
Email Service
```

---

# 84. Frontend team-কে আমি এই sequence-এ শেখাতাম

প্রথমে শুধু:

```text
1. Redis কী
2. Redis কেন
3. Redis কোথায় connect হয়েছে
4. SET / GET / DELETE
5. TTL
```

তারপর:

```text
6. Cache কী
7. Cache hit
8. Cache miss
9. DB → Redis
10. Redis → response
11. Cache invalidation
```

তারপর:

```text
12. OTP
13. Hash
14. TTL
15. Verify
16. Delete
```

সবশেষে:

```text
17. Redis + BullMQ
18. Queue
19. Worker
20. Background processing
```

এভাবে পড়ালে তারা শুধু code মুখস্থ করবে না, পুরো architecture বুঝবে।

---

# 85. Part 1 শেষ করার আগে যে flowটা মুখস্থ না, বুঝে বলতে পারতে হবে

একজন frontend developer যেন তোমাকে এভাবে explain করতে পারে:

> “Frontend থেকে request গেলে আগে route request নেয়, route controller-এ পাঠায়, controller service call করে, service Redis-এর সাথে কাজ করে। Cache use-case-এ আগে Redis check হয়; data থাকলে সেটা return হয়, না থাকলে PostgreSQL থেকে data এনে Redis-এ store করা হয়। OTP-এর ক্ষেত্রে OTP generate করে hash করে Redis-এ TTL সহ রাখা হয়, original OTP email-এ যায়, verification-এর সময় Redis-এর hash-এর সাথে submitted OTP-এর hash compare হয় এবং successful হলে key delete করা হয়।”

এটা explain করতে পারলে **Part 1-এর Redis architecture বুঝেছো।**

---

## Part 1-এর জন্য সবচেয়ে important files

তোমার team-কে code খুলে এই order-এ পড়াও:

```text
1. src/config/env.ts
2. src/lib/redis.ts
3. src/server.ts
4. src/router/routes.ts
5. src/modules/redis/redis.route.ts
6. src/modules/redis/redis.controller.ts
7. src/modules/redis/redis.service.ts
8. src/services/cache.service.ts
9. src/modules/auth/auth.service.ts
10. src/modules/auth/otp.service.ts
11. src/queues/connection.ts
12. src/queues/email.queue.ts
13. src/workers/email.worker.ts
```

**একটা জিনিস বিশেষভাবে মনে রেখো:** এই repo-তে Redis-এর সবচেয়ে valuable দুইটা real-world concept হলো **Caching** আর **OTP with TTL**। Basic `/redis/set` API মূলত শেখানোর জন্য; application architecture বুঝতে `cache.service.ts`, `auth.service.ts`, আর `otp.service.ts` বেশি important।


                                                                                      *** Payment Integration - SSLCOMMERZ ***

# Part 2 — SSLCommerz Payment: এই Repo ধরে Beginner-Friendly Complete Guide

এই part-এ আমরা payment-কে শুধু “SSLCommerz-এ টাকা পাঠানো” হিসেবে দেখব না। বরং পুরো system-টা বুঝব:

```text
Frontend
   ↓
Payment Init API
   ↓
Validation
   ↓
User Check
   ↓
Order Create
   ↓
Payment Create
   ↓
SSLCommerz
   ↓
Payment Page
   ↓
Customer Pays
   ↓
Success / Fail / Cancel Callback
   ↓
Backend Verification
   ↓
Database Update
   ↓
Payment Status
```

এই repo-তে payment implementation মূলত `src/modules/payment/` + Prisma `Order`/`Payment` model + `src/lib/sslcommerz.ts`-কে কেন্দ্র করে তৈরি হয়েছে।

---

# 1. প্রথমে একটা খুব important concept

Payment system বুঝতে হলে ৩টা জিনিস আলাদা করতে হবে:

```text
Order
Payment
Payment Gateway
```

এগুলো এক জিনিস না।

### Order

Customer কী কিনল / কোন order-এর জন্য টাকা দিচ্ছে।

### Payment

সেই order-এর টাকা পরিশোধের record।

### SSLCommerz

টাকা collect করার external payment gateway।

অর্থাৎ:

```text
Order
   ↓
Payment
   ↓
SSLCommerz
```

---

# 2. এই repo-তে Order model

File:

```text
prisma/order.prisma
```

Code:

```prisma
model Order {
  id        String      @id @default(uuid())
  userId    String
  amount    Decimal     @db.Decimal(10, 2)
  currency  String      @default("BDT")
  status    OrderStatus @default(PENDING)
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt

  user    Users    @relation(fields: [userId], references: [id])
  payment Payment?
}
```

এখানে Order-এর main information:

```text
id
userId
amount
currency
status
```

---

# 3. Order status

`prisma/enum.prisma`:

```prisma
enum OrderStatus {
  PENDING
  PAID
  FAILED
  CANCELLED
}
```

মানে একটা order-এর lifecycle:

```text
PENDING
   │
   ├── SUCCESS → PAID
   │
   ├── FAIL    → FAILED
   │
   └── CANCEL  → CANCELLED
```

---

# 4. Payment model

File:

```text
prisma/payment.prisma
```

```prisma
model Payment {
  id            String        @id @default(uuid())
  orderId       String        @unique
  transactionId String        @unique
  amount        Decimal       @db.Decimal(10, 2)
  currency      String        @default("BDT")
  status        PaymentStatus @default(PENDING)
  gateway       String        @default("SSLCOMMERZ")
  valid         String?
  paidAt        DateTime?
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  order Order @relation(fields: [orderId], references: [id])
}
```

Payment-এর জন্য আলাদা record রাখা হয়েছে।

---

# 5. Order আর Payment আলাদা কেন?

ধরো:

```text
Order #1001
Amount = 500
```

এই order-এর payment হতে পারে:

```text
Payment
transactionId = TXN123
status = SUCCESS
gateway = SSLCOMMERZ
```

এখন business-এর জন্য:

```text
Order = কী কেনা হচ্ছে / কেনা হয়েছে
Payment = কীভাবে ও কখন টাকা দেওয়া হয়েছে
```

এই separation খুব useful।

---

# 6. One-to-one relationship

এখানে:

```prisma
orderId String @unique
```

দেওয়া হয়েছে।

তার মানে একটা Order-এর সাথে একটি Payment record-এর relationship রাখা হচ্ছে।

Prisma-তে:

```prisma
payment Payment?
```

এবং:

```prisma
order Order
```

এটা one-to-one relation-এর দিকে যাচ্ছে।

---

# 7. Payment status

```prisma
enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  CANCELLED
}
```

এটা Order status-এর মতো হলেও দুটো আলাদা entity-এর status।

উদাহরণ:

```text
Order:
PAID

Payment:
SUCCESS
```

---

# 8. SSLCommerz কোথায় setup করা হয়েছে?

File:

```text
src/lib/sslcommerz.ts
```

Code:

```ts
import { createRequire } from "node:module";
import { env } from "../config/env.js";

const require = createRequire(import.meta.url);

const SSLCommerzPayment = require("sslcommerz-lts");

export const sslCommerz = new SSLCommerzPayment(
  env.sslStoreID,
  env.sslStorePassword,
  env.sslIsLive,
);
```

---

# 9. এখানে `createRequire()` কেন?

Project-এ:

```json
"type": "module"
```

আছে।

অর্থাৎ project ESM mode-এ চলছে।

কিন্তু `sslcommerz-lts` package এখানে CommonJS-style require ব্যবহার করার জন্য:

```ts
createRequire(import.meta.url)
```

ব্যবহার করা হয়েছে।

সহজভাবে:

> Current module system ESM, কিন্তু SSLCommerz library-এর loading style-এর সাথে compatibility রাখতে `createRequire()` ব্যবহার করা হয়েছে।

---

# 10. SSLCommerz credentials কোথা থেকে আসে?

`src/config/env.ts`:

```ts
sslStoreID: envVariables.SSL_STORE_ID,
sslStorePassword: envVariables.SSL_STORE_PASSWORD,
sslIsLive: envVariables.SSL_IS_LIVE === "true",
backendURL: envVariables.BACKEND_URL,
```

অর্থাৎ `.env`-এর sensitive credential সরাসরি code-এর মধ্যে লেখা হয়নি।

Conceptually:

```env
SSL_STORE_ID=...
SSL_STORE_PASSWORD=...
SSL_IS_LIVE=false
BACKEND_URL=http://localhost:5000
```

---

# 11. `SSL_IS_LIVE=false` কেন?

Payment gateway সাধারণত sandbox/test mode এবং live mode আলাদা রাখে।

Development-এর সময়:

```text
false
```

মানে test/sandbox environment।

Production-এ:

```text
true
```

হওয়ার সম্ভাবনা।

---

# 12. এখন Payment module structure

এই folder:

```text
src/modules/payment/
```

এর মধ্যে:

```text
payment.controller.ts
payment.route.ts
payment.service.ts
payment.validation.ts
```

Architecture:

```text
Route
   ↓
Controller
   ↓
Service
   ↓
Prisma / SSLCommerz
```

এখানে Redis-এর মতো একই architecture pattern দেখতে পাচ্ছো।

---

# 13. Root route

`src/router/routes.ts`:

```ts
{
  path: "/payment",
  router: paymentRouter,
}
```

আর `app.ts`:

```ts
app.use("/api/v1", router);
```

তাই route শুরু:

```text
/api/v1/payment
```

---

# 14. প্রথম endpoint — Initialize Payment

`payment.route.ts`:

```ts
router.post("/init", paymentController.initPayment);
```

Final endpoint:

```http
POST /api/v1/payment/init
```

Frontend-এর payment process **এই endpoint থেকেই শুরু হবে**।

---

# 15. Frontend কী পাঠাবে?

Validation schema:

```ts
export const paymentSchema = z.object({
  userId: z.string().uuid(),
  amount: z.coerce.number().min(10, "Minimum number is 10 Taka"),
  customerName: z.string().min(3, "Minimum 3 character is required"),
  customerEmail: z.string().email("Invalid email address"),
  customerPhone: z.string().min(11, "Minimum 11 character is required"),
  customerAddress: z.string().min(3, "Minimum 3 character is required"),
  customerCity: z.string(),
  customerPostCode: z.string(),
  customerCountry: z.string().min(3, "Minimum 3 character is required"),
});
```

তাই example request:

```json
{
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "amount": 500,
  "customerName": "Shahariar",
  "customerEmail": "customer@example.com",
  "customerPhone": "01700000000",
  "customerAddress": "Dhaka",
  "customerCity": "Dhaka",
  "customerPostCode": "1200",
  "customerCountry": "Bangladesh"
}
```

---

# 16. Validation কেন controller-এ?

Controller:

```ts
const data = paymentSchema.parse(req.body);
```

মানে frontend যা পাঠিয়েছে সেটা valid কিনা আগে check করা হচ্ছে।

যেমন:

```text
amount = 5
```

হলে reject।

কারণ minimum:

```text
10 Taka
```

আর:

```text
customerEmail = abc
```

হলে reject।

---

# 17. কেন validation দরকার?

Frontend validation থাকলেই backend validation বাদ দেওয়া যাবে না।

কারণ client-side validation bypass করা সম্ভব।

তাই:

```text
Frontend validation
      +
Backend validation
```

দুইটাই থাকা উচিত।

---

# 18. Controller-এর পর service

Controller:

```ts
const result = await initPaymentService(data);
```

অর্থাৎ actual payment logic service-এ।

এখানে controller শুধু:

```text
Request
↓
Validate
↓
Service
↓
Response
```

করছে।

---

# 19. `initPaymentService()` শুরু

```ts
export const initPaymentService = async (
  data: PaymentSchemaType
) => {
```

এখানে `data` হলো validated request body।

---

# 20. প্রথম কাজ — User check

```ts
const user = await prisma.users.findUnique({
  where: {
    id: data["userId"],
  },
});
```

Backend প্রথমে check করছে:

> এই user সত্যিই database-এ আছে?

---

# 21. User না থাকলে

```ts
if (!user) {
  throw new AppError(
    status.NOT_FOUND,
    "User not found"
  );
}
```

এটা খুব reasonable check।

কারণ user ছাড়া order/payment তৈরি করা উচিত না।

---

# 22. Transaction ID কী?

তারপর:

```ts
const transactionId = generateTransactionId();
```

Function:

```ts
const generateTransactionId = () => {
  return `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
};
```

Possible result:

```text
TXN17500000001234
```

---

# 23. Transaction ID কেন দরকার?

Customer-এর payment-এর একটা unique identifier দরকার।

যেমন:

```text
TXN123456
```

এই একই ID:

```text
Payment database
        +
SSLCommerz
        +
Callback
```

সব জায়গায় payment identify করতে সাহায্য করবে।

---

# 24. Current transaction ID implementation-এর issue

এখানে:

```ts
Date.now()
+
Math.random()
```

ব্যবহার হচ্ছে।

এটা basic unique ID generation-এর জন্য workable, কিন্তু large-scale production payment system-এর জন্য stronger uniqueness strategy ভালো।

কারণ payment system-এ transaction identifier collision একদম avoid করা দরকার।

Better approach হতে পারে:

```text
crypto.randomUUID()
```

অথবা আরও strict application-specific transaction ID design।

---

# 25. এবার Order create হচ্ছে

সবচেয়ে important code:

```ts
const order = await prisma.order.create({
  data: {
    userId: data.userId,
    amount: data.amount,
    payment: {
      create: {
        transactionId,
        amount: data.amount,
      },
    },
  },
});
```

এটা beginners-এর কাছে প্রথমে complicated লাগতে পারে।

এটা ভেঙে দেখি।

---

# 26. Backend আসলে দুইটা record তৈরি করছে

Conceptually:

```text
Order
──────
id = ORDER-1
userId = USER-1
amount = 500
status = PENDING
```

এবং একই সাথে:

```text
Payment
────────
orderId = ORDER-1
transactionId = TXN123
amount = 500
status = PENDING
```

---

# 27. Nested create কী?

এই অংশ:

```ts
payment: {
  create: {
    ...
  }
}
```

Prisma-এর nested write।

মানে:

> Order create করার সময় তার related Payment-ও create করো।

এটা nice approach।

---

# 28. কেন এটা ভালো?

দুইটা আলাদা query না করে:

```ts
create Order
create Payment
```

একই logical operation-এর মধ্যে relation তৈরি করা হচ্ছে।

Code cleaner হয়েছে।

---

# 29. কিন্তু একটা subtle issue

Order + Payment database create হয়েছে:

```text
DB
 ↓
PENDING order
PENDING payment
```

এর পর SSLCommerz initialization হবে।

যদি SSLCommerz init fail করে:

```ts
const response = await sslCommerz.init(paymentData);
```

তাহলে database-এ:

```text
PENDING Order
PENDING Payment
```

থেকে যেতে পারে।

---

# 30. এটা কেন সমস্যা?

ধরো SSLCommerz server unavailable।

তখন:

```text
Order created ✅
Payment created ✅
SSLCommerz init ❌
```

Customer payment page পেল না।

কিন্তু database-এ order already আছে।

এই ধরনের state cleanup/handling নিয়ে production design করা দরকার।

---

# 31. Better approach কী হতে পারে?

একটা practical approach:

```text
Validate user
   ↓
Create order/payment as PENDING
   ↓
Initialize gateway
   ↓
If gateway init fails
   → mark/cancel order/payment
```

অথবা design অনুযায়ী gateway initialization ও internal order creation-এর orchestration আরও carefully করা যায়।

Important হলো:

> Gateway failure হলে orphaned pending records কীভাবে handle হবে, সেটা explicitly define করতে হবে।

---

# 32. SSLCommerz payment data

এখন:

```ts
const paymentData = {
```

এই object gateway-কে দেওয়া হবে।

এর মধ্যে:

```ts
total_amount
currency
tran_id
success_url
fail_url
cancel_url
```

ইত্যাদি আছে।

---

# 33. `total_amount`

```ts
total_amount: data.amount,
```

Customer যে amount পাঠিয়েছে:

```text
500
```

gateway-কে সেটাই দেওয়া হচ্ছে।

---

# 34. `currency`

```ts
currency: "BDT"
```

Bangladeshi Taka।

---

# 35. `tran_id`

```ts
tran_id: transactionId,
```

যে transaction ID আমরা database-এ create করেছি, সেটাই gateway-এ পাঠানো হচ্ছে।

এটা খুব important link:

```text
Our DB
transactionId
      ↕
SSLCommerz
tran_id
```

---

# 36. Callback URLs

সবচেয়ে important তিনটা field:

```ts
success_url:
`${env.backendURL}/api/v1/payment/success`

fail_url:
`${env.backendURL}/api/v1/payment/fail`

cancel_url:
`${env.backendURL}/api/v1/payment/cancel`
```

এর মানে payment শেষ হওয়ার পর SSLCommerz backend-কে callback/request করবে।

---

# 37. Success flow

Customer payment successful করলে:

```text
SSLCommerz
   ↓
POST /api/v1/payment/success
```

---

# 38. Fail flow

Payment fail হলে:

```text
SSLCommerz
   ↓
POST /api/v1/payment/fail
```

---

# 39. Cancel flow

Customer payment cancel করলে:

```text
SSLCommerz
   ↓
POST /api/v1/payment/cancel
```

---

# 40. `product_name`

```ts
product_name: `Order ${order.id}`,
```

Gateway-এ product/order reference হিসেবে পাঠানো হচ্ছে।

---

# 41. Customer information

যেমন:

```ts
cus_name:
  data.customerName ||
  user.name ||
  "Customer Name",
```

এখানে fallback chain আছে।

মানে:

```text
request-এর customerName আছে?
   ↓
হ্যাঁ → সেটাই
না
   ↓
user.name আছে?
   ↓
হ্যাঁ → সেটাই
না
   ↓
"Customer Name"
```

একই pattern email/phone/address-এর ক্ষেত্রেও আছে।

---

# 42. কেন fallback?

ধরো frontend customerName পাঠায়নি।

Backend user database থেকে name নিতে পারবে।

এটা defensive programming-এর একটা basic form।

---

# 43. SSLCommerz init

সব preparation শেষে:

```ts
const response = await sslCommerz.init(paymentData);
```

এটাই external gateway call।

মানে:

```text
Our Backend
    ↓
SSLCommerz API
    ↓
Payment Session
```

---

# 44. SSLCommerz কী return করছে?

Code:

```ts
if (!response.GatewayPageURL) {
  throw new AppError(
    status.INTERNAL_SERVER_ERROR,
    response.failedreason || "Payment gateway error"
  );
}
```

যদি `GatewayPageURL` না আসে:

```text
payment initialization failed
```

---

# 45. Gateway page URL

Success হলে:

```ts
return {
  orderId: order.id,
  transactionId,
  paymentUrl: response.GatewayPageURL,
};
```

Frontend এখন সবচেয়ে important information পেয়ে যায়:

```json
{
  "orderId": "...",
  "transactionId": "TXN...",
  "paymentUrl": "https://..."
}
```

---

# 46. Frontend এখন কী করবে?

Frontend:

```text
POST /payment/init
```

করবে।

Response থেকে:

```js
paymentUrl
```

নেবে।

তারপর customer-কে সেই payment page-এ redirect করবে।

Conceptually:

```text
Frontend
   ↓
payment/init
   ↓
paymentUrl
   ↓
window.location.href = paymentUrl
```

---

# 47. পুরো initiation flow

```text
Frontend
   │
   │ POST /payment/init
   ▼
Controller
   │
   │ validate
   ▼
Payment Service
   │
   ├── User check
   │
   ├── Generate transactionId
   │
   ├── Create Order
   │
   ├── Create Payment
   │
   ├── Prepare gateway data
   │
   └── sslCommerz.init()
            │
            ▼
       SSLCommerz
            │
            ▼
      GatewayPageURL
            │
            ▼
         Backend
            │
            ▼
         Frontend
            │
            ▼
      Redirect customer
```

---

# 48. সবচেয়ে important বিষয়

এখানে একটা misconception avoid করো:

**Backend নিজে টাকা নিচ্ছে না।**

Backend:

```text
Order create করে
Payment record create করে
SSLCommerz session initialize করে
```

তারপর customer actual payment gateway page-এ payment করে।

---

# 49. এখন আসল গুরুত্বপূর্ণ অংশ — Success Callback

Route:

```ts
router.post(
  "/success",
  paymentController.successPayment
);
```

---

# 50. Controller কী করছে?

```ts
const payload = req.body;

const result =
  await confirmPaymentService(payload);
```

এখানে SSLCommerz callback-এ যে data পাঠিয়েছে সেটা নেওয়া হচ্ছে।

তারপর service-এ পাঠানো হচ্ছে।

---

# 51. `confirmPaymentService()`

```ts
export const confirmPaymentService = async (
  payload: Record<string, any>
) => {
```

এটা payment confirmation-এর main engine।

---

# 52. Transaction ID বের করা

```ts
const transactionId =
  String(
    payload.tran_id ||
    payload.transactionId ||
    ""
  );
```

মানে callback-এ `tran_id` থাকলে সেটা।

না থাকলে custom `transactionId` try করছে।

---

# 53. Validation ID

```ts
const validId =
  String(
    payload.val_id ||
    payload.validId ||
    ""
  );
```

SSLCommerz validation-এর জন্য `val_id` important।

---

# 54. Empty হলে reject

```ts
if (
  !transactionId ||
  transactionId === "undefined" ||
  !validId ||
  validId === "undefined"
) {
  throw new AppError(
    status.BAD_REQUEST,
    "Invalid payment confirmation data"
  );
}
```

মানে payment confirm করার প্রয়োজনীয় identifier না থাকলে process বন্ধ।

---

# 55. Database-এ Payment খোঁজা

```ts
const payment =
  await prisma.payment.findUnique({
    where: {
      transactionId,
    },
    include: {
      order: true,
    },
  });
```

এখানে backend বলছে:

> আমাদের database-এ এই transaction-এর payment আছে তো?

---

# 56. কেন আগে DB check?

কারণ external gateway থেকে request আসলেই blindly success mark করা যাবে না।

আমাদের নিজের database record-এর সাথে match করতে হবে।

---

# 57. Payment না থাকলে

```ts
if (!payment) {
  throw new AppError(
    status.NOT_FOUND,
    "Payment not found"
  );
}
```

এতে unknown transaction reject হবে।

---

# 58. এখন সবচেয়ে important security step

```ts
const paymentCheckvalidation =
  await sslCommerz.validate({
    val_id: validId,
  });
```

এখানে backend SSLCommerz-কে জিজ্ঞেস করছে:

> এই payment transaction সত্যিই valid হয়েছে কি?

এটা অত্যন্ত important।

---

# 59. কেন শুধু callback payload trust করা যাবে না?

ধরো কেউ manually request পাঠাল:

```http
POST /payment/success
```

Body:

```json
{
  "tran_id": "TXN123",
  "val_id": "fake"
}
```

যদি backend শুধু callback data দেখে:

```text
SUCCESS
```

mark করে দেয়, তাহলে security problem।

তাই gateway-side validation হচ্ছে।

---

# 60. Validation result check

```ts
if (
  !paymentCheckvalidation ||
  (
    paymentCheckvalidation.status !== "VALID" &&
    paymentCheckvalidation.status !== "VALIDATED"
  )
) {
  throw new AppError(
    status.BAD_REQUEST,
    "Payment validation failed"
  );
}
```

Allowed statuses:

```text
VALID
VALIDATED
```

হলে payment valid ধরা হচ্ছে।

---

# 61. Transaction ID match

এরপর:

```ts
if (
  paymentCheckvalidation.tran_id !==
  payment.transactionId
```

দিয়ে check করছে।

মানে:

```text
Gateway transaction
        =
Our transaction
```

হতে হবে।

---

# 62. Amount match

সাথে:

```ts
Number(paymentCheckvalidation.amount)
  !== Number(payment.amount)
```

মানে:

```text
Gateway amount
      =
Our database amount
```

হতে হবে।

এটা payment security-এর খুব important check।

---

# 63. কেন amount compare করা দরকার?

ধরো database:

```text
amount = 500
```

কিন্তু malicious/incorrect callback:

```text
amount = 50
```

তাহলে payment success accept করা উচিত না।

সেই জন্য:

```text
Transaction ID match
+
Amount match
+
Gateway validation
```

এই তিনটা খুব গুরুত্বপূর্ণ।

---

# 64. এখন database update

সব validation pass করলে:

```ts
await prisma.$transaction([
```

শুরু হচ্ছে।

এটা database transaction।

---

# 65. Payment update

```ts
prisma.payment.update({
  where: {
    transactionId,
  },
  data: {
    status: "SUCCESS",
    valid: paymentCheckvalidation.val_id || validId,
    paidAt: new Date(),
  },
})
```

Payment:

```text
PENDING
   ↓
SUCCESS
```

হচ্ছে।

---

# 66. Order update

একই transaction-এর মধ্যে:

```ts
prisma.order.update({
  where: {
    id: payment.orderId,
  },
  data: {
    status: "PAID",
  },
})
```

Order:

```text
PENDING
   ↓
PAID
```

---

# 67. কেন DB transaction?

এটা খুব important।

ধরো Payment update হলো:

```text
SUCCESS ✅
```

কিন্তু Order update হলো:

```text
PAID ❌
```

তাহলে inconsistent data।

DB transaction-এর লক্ষ্য:

```text
দুইটাই success
```

অথবা:

```text
কোনোটাই partially commit না হওয়া
```

---

# 68. পুরো success flow

```text
SSLCommerz
    │
    │ success callback
    ▼
/payment/success
    │
    ▼
Controller
    │
    ▼
confirmPaymentService()
    │
    ├── Get transactionId
    │
    ├── Get val_id
    │
    ├── Find Payment in DB
    │
    ├── SSLCommerz validate()
    │
    ├── Check transactionId
    │
    ├── Check amount
    │
    └── DB transaction
           ├── Payment → SUCCESS
           └── Order   → PAID
```

---

# 69. একটা bug/consistency issue

Database update:

```ts
paidAt: new Date(),
```

করার পর return:

```ts
paidAt: new Date(),
```

আবার নতুন `Date` তৈরি করছে।

অর্থাৎ database-এ save হওয়া timestamp আর response-এর timestamp theoretically exactly same নাও হতে পারে।

Better approach:

```text
payment update-এর actual paidAt
```

return করা।

অথবা update result capture করা।

---

# 70. আরেকটা production-level issue — idempotency

ধরো SSLCommerz success callback দুবার পাঠালো।

প্রথমবার:

```text
PENDING → SUCCESS
PENDING → PAID
```

দ্বিতীয়বার আবার same request এলো।

Current implementation আবার update করার চেষ্টা করবে।

Payment systems-এ repeated callback handle করার জন্য idempotency খুব important।

Better:

```text
যদি payment already SUCCESS
→ duplicate callback safely handle
→ আবার unnecessary processing না করা
```

---

# 71. Fail flow

Route:

```ts
router.post(
  "/fail",
  paymentController.failedPayment
);
```

Controller:

```ts
const transactionId =
  req.body?.tran_id ||
  req.body?.transactionId ||
  req.body?.tranId ||
  String(req.query?.tran_id || "");
```

কিছু possible field name support করছে।

---

# 72. তারপর

```ts
const result =
  await markFailedPayment(
    transactionId,
    "FAILED"
  );
```

অর্থাৎ একই function দিয়ে failed state update করা হচ্ছে।

---

# 73. `markFailedPayment()`

প্রথমে transactionId valid কিনা:

```ts
if (
  !transactionId ||
  typeof transactionId !== "string"
) {
  throw new AppError(
    status.BAD_REQUEST,
    "Invalid transaction ID"
  );
}
```

---

# 74. Payment খোঁজা

```ts
const payment =
  await prisma.payment.findUnique({
    where: {
      transactionId,
    },
  });
```

Payment না থাকলে:

```text
404 Payment not found
```

---

# 75. তারপর DB transaction

```ts
await prisma.$transaction([
```

Payment:

```text
PENDING → FAILED
```

Order:

```text
PENDING → FAILED
```

---

# 76. Cancel flow

Cancel controller-ও একই function use করছে:

```ts
await markFailedPayment(
  transactionId,
  "CANCELLED"
);
```

এটা reusable design।

একটা function:

```text
markFailedPayment(
  transactionId,
  statusType
)
```

দুই ধরনের result handle করছে:

```text
FAILED
CANCELLED
```

---

# 77. এটা কেন ভালো?

আলাদা:

```text
markFailed()
markCancelled()
```

লিখে duplicate code তৈরি করা হয়নি।

বরং generic:

```ts
statusType
```

দেওয়া হয়েছে।

এটা cleaner।

---

# 78. Status endpoint

Route:

```ts
router.get(
  "/status/:transactionId",
  paymentController.statusPayment
);
```

Final:

```http
GET /api/v1/payment/status/TXN123456
```

---

# 79. এটা কেন দরকার?

Frontend payment page থেকে ফেরার পরে payment status জানতে চাইতে পারে।

Frontend:

```text
GET /payment/status/:transactionId
```

করবে।

---

# 80. Service

```ts
const payment =
  await prisma.payment.findUnique({
    where: {
      transactionId,
    },
    include: {
      order: true,
    },
  });
```

তারপর:

```ts
return {
  transactionId: payment.transactionId,
  orderId: payment.orderId,
  amount: payment.amount,
  status: payment.status,
  paidAt: payment.paidAt,
};
```

---

# 81. Frontend-এর জন্য possible status

Frontend roughly এই states handle করতে পারে:

```text
PENDING
SUCCESS
FAILED
CANCELLED
```

UI:

```text
PENDING    → "Payment processing..."
SUCCESS    → "Payment successful"
FAILED     → "Payment failed"
CANCELLED  → "Payment cancelled"
```

---

# 82. Payment-এর পুরো lifecycle

এটা সবচেয়ে important diagram:

```text
                 FRONTEND
                    │
                    │ POST /payment/init
                    ▼
              Payment Controller
                    │
                    ▼
              Payment Service
                    │
          ┌─────────┼───────────┐
          │         │           │
          ▼         ▼           ▼
       Validate   User check   TXN ID
          │                     │
          └─────────┬───────────┘
                    ▼
             Create Order
                    │
                    ▼
             Create Payment
                    │
                    ▼
          SSLCommerz.init()
                    │
                    ▼
              paymentUrl
                    │
                    ▼
              FRONTEND
                    │
                    ▼
            SSLCommerz Page
                    │
          ┌─────────┼─────────┐
          │         │         │
       SUCCESS     FAIL     CANCEL
          │         │         │
          ▼         ▼         ▼
       /success   /fail    /cancel
          │
          ▼
   SSLCommerz.validate()
          │
          ▼
 Transaction + Amount check
          │
          ▼
      DB Transaction
        ├───────┐
        ▼       ▼
     Payment   Order
     SUCCESS    PAID
```

---

# 83. Frontend developer-এর actual responsibility

Frontend developer-কে backend-এর internal Prisma code জানতেই হবে—এমন না।

তাদের main flow:

### Step 1

Payment initiate:

```http
POST /api/v1/payment/init
```

### Step 2

Response:

```json
{
  "orderId": "...",
  "transactionId": "...",
  "paymentUrl": "..."
}
```

### Step 3

Customer-কে:

```text
paymentUrl
```

এ redirect করা।

### Step 4

Payment result-এর UI handle করা।

### Step 5

প্রয়োজনে:

```http
GET /api/v1/payment/status/:transactionId
```

দিয়ে backend state check করা।

---

# 84. একটা very important frontend/backend distinction

Frontend থেকে:

```text
"payment successful"
```

state ধরে নেওয়া উচিত না শুধু browser redirect-এর ওপর।

কারণ payment state **backend database**-এর।

Ideal mental model:

```text
Browser
   ↓
Gateway
   ↓
Backend validation
   ↓
Database
   ↓
Frontend status
```

অর্থাৎ source of truth:

```text
Backend DB
```

---

# 85. Current repo-এর একটা important limitation

Success/fail/cancel endpoint-গুলো:

```text
/payment/success
/payment/fail
/payment/cancel
```

একই backend API response দিচ্ছে।

Real-world UX-এ অনেক application payment callback-এর পরে user-কে frontend page-এ redirect করে, যেমন:

```text
https://frontend.com/payment/success?transactionId=...
```

বা:

```text
https://frontend.com/payment/failed
```

Current repo implementation মূলত backend callback endpoint + JSON response করছে।

অর্থাৎ frontend integration করার সময় এই partটা আলাদা করে design করতে হবে।

---

# 86. `success_url` vs frontend success page

Current:

```ts
success_url:
`${env.backendURL}/api/v1/payment/success`
```

এটা **backend URL**।

এখানে অনেক beginner ভুল করে ভাবে:

> এটা frontend success page।

না।

এটা gateway-এর callback destination।

একটা more complete architecture হতে পারে:

```text
SSLCommerz
   ↓
Backend success callback
   ↓
Validate
   ↓
DB update
   ↓
Redirect
   ↓
Frontend success page
```

এটা user experience-এর জন্য আরও natural।

---

# 87. Current implementation-এর ভালো দিক

এই repo থেকে কিছু genuinely ভালো pattern শেখানো যায়।

### 1. Validation আছে

```ts
paymentSchema.parse(req.body)
```

### 2. User existence check আছে

```ts
findUnique()
```

### 3. Order এবং Payment আলাদা

ভালো domain separation।

### 4. Transaction ID আছে

Payment tracking-এর জন্য essential।

### 5. Gateway callback validation আছে

```ts
sslCommerz.validate()
```

খুব important।

### 6. Transaction ID + amount match করা হচ্ছে

Security-এর জন্য ভালো।

### 7. Payment + Order update DB transaction-এর মধ্যে

খুব ভালো practice।

### 8. Failed/Cancelled logic reuse করা হয়েছে

```ts
markFailedPayment()
```

---

# 88. Current implementation-এর উন্নতির জায়গা

এগুলো frontend team-এর সাথে “code review” অংশে আলোচনা করতে পারো।

### 1. Transaction ID generation

Current:

```ts
Date.now() + Math.random()
```

Better:

```text
crypto-based unique ID
```

---

### 2. Gateway failure cleanup

Current:

```text
Create Order
Create Payment
      ↓
SSLCommerz init fails
      ↓
PENDING record remains
```

এই state handle করা দরকার।

---

### 3. Idempotency

Repeated success callback safely handle করা দরকার।

---

### 4. `paidAt`

Current response-এ fresh `new Date()`।

Database-এর saved timestamp use করা better।

---

### 5. Payment amount server-controlled হওয়া উচিত

এটা খুব important production concept।

Current request-এ:

```json
{
  "amount": 500
}
```

Frontend amount পাঠাচ্ছে।

Real e-commerce/order system-এ ideally frontend যেন arbitrary:

```json
{
  "amount": 1
}
```

পাঠিয়ে payment price বদলাতে না পারে।

Better:

```text
Frontend
   ↓
productId / orderId
   ↓
Backend
   ↓
DB থেকে actual price
   ↓
Calculate total
   ↓
Create payment
```

অর্থাৎ **money calculation backend-এর responsibility** হওয়া উচিত।

এই repo-তে actual product/order pricing logic নেই, তাই demo implementation হিসেবে amount request থেকে নেওয়া হচ্ছে।

এটা production system-এ সবচেয়ে important improvement-এর একটা।

---

# 89. আরও ভালো API design

Current:

```text
POST /payment/init
{
  userId,
  amount,
  customerName,
  ...
}
```

Production e-commerce হলে আমি conceptually prefer করতাম:

```text
POST /payment/init
{
  orderId
}
```

Backend:

```text
orderId
 ↓
Order fetch
 ↓
Actual amount calculate/verify
 ↓
Payment create
 ↓
Gateway init
```

এতে frontend price manipulate করতে পারবে না।

---

# 90. Order-first architecture কেন better

Current design:

```text
Frontend amount
      ↓
Create Order
      ↓
Payment
```

Better domain flow:

```text
Cart / Product
      ↓
Create Order
      ↓
Order amount finalized
      ↓
Create Payment
      ↓
Gateway
```

কারণ Order হলো business record, Payment হলো settlement record।

---

# 91. Payment status-এর জন্য state machine চিন্তা করো

Current:

```text
PENDING
SUCCESS
FAILED
CANCELLED
```

কিন্তু theoretically সব transition valid না।

যেমন:

```text
SUCCESS → FAILED
```

normally হওয়া উচিত না।

তাই production-এ status transition rules রাখা ভালো।

Conceptually:

```text
PENDING
 ├── SUCCESS
 ├── FAILED
 └── CANCELLED

SUCCESS
 └── terminal state
```

---

# 92. Callback endpoint security

বর্তমানে:

```text
POST /payment/success
```

public route হিসেবে আছে।

এখানে authentication না থাকাটাই necessarily problem না, কারণ gateway callback external system থেকে আসবে।

কিন্তু security আসে:

```text
Gateway validation
+
Transaction match
+
Amount match
+
State check
+
Idempotency
```

থেকে।

এটাই payment callback security model-এর important lesson।

---

# 93. কেন `val_id` এত important?

Simplify করে:

```text
tran_id
```

আমাদের transaction চিনতে সাহায্য করে।

আর:

```text
val_id
```

gateway-side payment validation-এর reference হিসেবে কাজ করছে।

Flow:

```text
Gateway callback
     │
     ├── tran_id
     └── val_id
           │
           ▼
     sslCommerz.validate()
           │
           ▼
      Confirm payment
```

---

# 94. Frontend team-কে exactly কী শেখাবে?

আমি class-টা এভাবে ভাগ করতাম:

### প্রথম 15 মিনিট

```text
Order
Payment
Gateway
Transaction ID
```

### পরের 20 মিনিট

```text
/payment/init
validation
user check
order create
payment create
```

### পরের 15 মিনিট

```text
SSLCommerz.init()
paymentUrl
frontend redirect
```

### পরের 25 মিনিট

```text
success callback
val_id
validate()
transaction match
amount match
```

### পরের 15 মিনিট

```text
$transaction()
Payment SUCCESS
Order PAID
```

### শেষে

```text
FAIL
CANCEL
STATUS
```

এভাবে শেখালে code memorization-এর বদলে flow বুঝবে।

---

# 95. Payment module-এর file-by-file cheat sheet

| File                                        | কাজ                                    |
| ------------------------------------------- | -------------------------------------- |
| `src/config/env.ts`                         | SSLCommerz credentials/environment নেয় |
| `src/lib/sslcommerz.ts`                     | SSLCommerz client তৈরি করে             |
| `src/router/routes.ts`                      | `/payment` module register করে         |
| `src/modules/payment/payment.route.ts`      | payment endpoints define করে           |
| `src/modules/payment/payment.controller.ts` | HTTP request/response handle করে       |
| `src/modules/payment/payment.validation.ts` | request validation                     |
| `src/modules/payment/payment.service.ts`    | পুরো payment business logic            |
| `prisma/order.prisma`                       | Order DB model                         |
| `prisma/payment.prisma`                     | Payment DB model                       |
| `prisma/enum.prisma`                        | Order/Payment statuses                 |

---

# 96. Frontend-এর জন্য API map

```text
POST /api/v1/payment/init
        │
        └── Start payment

POST /api/v1/payment/success
        │
        └── Gateway success callback

POST /api/v1/payment/fail
        │
        └── Gateway failure callback

POST /api/v1/payment/cancel
        │
        └── Gateway cancellation callback

GET /api/v1/payment/status/:transactionId
        │
        └── Check payment state
```

---

# 97. Final mental model

তোমাদের frontend team যেন এইটা বুঝে:

```text
           CUSTOMER
              │
              ▼
          FRONTEND
              │
              │ initialize
              ▼
          BACKEND
              │
       ┌──────┴──────┐
       ▼             ▼
     Order         Payment
       │             │
       └──────┬──────┘
              │
              ▼
         SSLCommerz
              │
              ▼
        Customer pays
              │
       ┌──────┼──────┐
       ▼      ▼      ▼
    SUCCESS  FAIL  CANCEL
       │
       ▼
 validate with gateway
       │
       ▼
  transaction match
       │
       ▼
   amount match
       │
       ▼
 Database transaction
       │
   ┌───┴────┐
   ▼        ▼
Payment    Order
SUCCESS    PAID
```

---

# 98. এক লাইনে পুরো payment system

**Frontend payment শুরু করে → Backend Order/Payment তৈরি করে → SSLCommerz payment page দেয় → Customer gateway-এ pay করে → SSLCommerz callback পাঠায় → Backend gateway দিয়ে payment validate করে → transaction + amount মিলিয়ে দেখে → তারপর এক transaction-এর মধ্যে Payment = SUCCESS এবং Order = PAID করে।**

এই flow-টাই Part 2-এর core।

---

# 99. সবচেয়ে important 10টা জিনিস

Frontend team এই 10টা clear বুঝলেই payment implementation বুঝে গেছে:

```text
1. Order আর Payment আলাদা কেন
2. Transaction ID কেন
3. Payment init API কেন
4. GatewayPageURL কী
5. success_url / fail_url / cancel_url কী
6. Callback কী
7. val_id কী কাজে লাগে
8. sslCommerz.validate() কেন দরকার
9. transaction + amount match কেন করা হয়
10. DB transaction কেন দরকার
```

আর production discussion-এ এই 5টা extra point তুলবে:

```text
1. Frontend যেন amount manipulate করতে না পারে
2. Gateway failure হলে pending records কী হবে
3. Duplicate callback / idempotency
4. Payment state transition
5. Callback-এর পরে frontend redirect strategy
```

**Part 3** হবে এই repo-র Swagger/OpenAPI পুরো flow—`payment.route.ts`-এর `@openapi` comments কীভাবে `swagger-jsdoc` দিয়ে spec বানাচ্ছে, `app.ts` কীভাবে Swagger UI attach করছে, Swagger থেকে frontend team কীভাবে API বুঝবে/test করবে, এবং নতুন endpoint-এর documentation কীভাবে লিখবে।

                                                                                       *** Swagger ***

# Part 3 — Swagger / OpenAPI: এই Repo ধরে Beginner-Friendly Complete Guide

এখন Redis আর Payment-এর পরে Swagger বুঝলে পুরো backend-এর একটা বড় picture complete হবে।

এই project-এ Swagger-এর architecture মূলত:

```text id="w8p7q4"
Route file
   │
   │ @openapi comments
   ▼
swagger-jsdoc
   │
   ▼
OpenAPI specification
   │
   ▼
swaggerSpecs
   │
   ▼
swagger-ui-express
   │
   ▼
/api-docs
   │
   ▼
Browser Swagger UI
```

সবচেয়ে important কথা:

> **Swagger backend API চালায় না। Swagger মূলত API-কে document করে এবং interactiveভাবে test করার UI দেয়।**

---

# 1. Swagger কেন লাগলো?

ধরো backend-এ ৫০টা API আছে।

Frontend developer জিজ্ঞেস করবে:

```text
POST /api/v1/payment/init

কি body পাঠাব?
কোন field required?
amount number নাকি string?
success response কেমন?
error response কেমন?
GET নাকি POST?
```

শুধু route code দেখে এগুলো manually খুঁজে বের করা inconvenient।

Swagger এটার একটা visual documentation দেয়।

তখন frontend developer browser খুলে দেখবে:

```text
Payment
   POST /payment/init
```

expand করলে:

```text
Request body
Response
Parameters
Examples
```

সব দেখতে পারবে।

---

# 2. এই repo-তে Swagger-এর package দুটো

`package.json`:

```json id="3snw2c"
"swagger-jsdoc": "^6.3.0",
"swagger-ui-express": "^5.0.1"
```

এখানে দুইটা package-এর কাজ আলাদা।

### `swagger-jsdoc`

Code-এর মধ্যে লেখা OpenAPI comments পড়ে specification বানায়।

```text id="p2xqfz"
Comments
   ↓
swagger-jsdoc
   ↓
JSON specification
```

### `swagger-ui-express`

সেই specification-কে সুন্দর browser UI-তে দেখায়।

```text id="z0t0k0"
OpenAPI spec
    ↓
swagger-ui-express
    ↓
Interactive documentation
```

---

# 3. তাই দুটাকে একসাথে মনে রাখো

```text id="6r1krm"
swagger-jsdoc
= documentation তৈরি করে

swagger-ui-express
= documentation দেখায়
```

এই distinction খুব important।

---

# 4. Swagger কোথা থেকে শুরু হচ্ছে?

Main file:

```text id="b9xzh7"
src/docs/swagger.ts
```

এখানে:

```ts id="m8mtj9"
import swaggerJSDoc from "swagger-jsdoc";
import { env } from "../config/env.js";
```

প্রথম line:

```ts id="kxczg4"
swaggerJSDoc
```

ব্যবহার করে OpenAPI specification generate করা হবে।

---

# 5. `options` object

Code:

```ts id="l7m0et"
const options: swaggerJSDoc.Options = {
```

এখানে Swagger-কে বলা হচ্ছে:

> আমার documentation কীভাবে তৈরি করবে?

এই object-এর মধ্যে মূলত দুইটা বড় অংশ:

```text id="i9u8w7"
definition
apis
```

---

# 6. `definition` কী?

```ts id="kd0u6q"
definition: {
```

এখানে global API information রাখা হয়েছে।

মানে:

```text id="y2q3ye"
আমার API-এর নাম কী?
OpenAPI version কত?
Server কোথায়?
Authentication কেমন?
Common schemas কী?
```

---

# 7. OpenAPI version

```ts id="ktsbvn"
openapi: "3.0.0",
```

এখানে বলা হয়েছে:

> এই documentation OpenAPI 3.0 specification follow করবে।

এটা Swagger UI-এর জন্য একটা standard format।

সহজভাবে:

```text id="xkqef8"
OpenAPI
   ↓
একটা standard language
যেভাবে API describe করা হয়
```

---

# 8. `info`

```ts id="lk59c8"
info: {
  title: "Rise Together Mentoring Backend API",
  version: "1.0.0",
  description: "Production API Documentation for Mentoring & Payment Gateway Setup",
```

এগুলো documentation-এর পরিচয়।

Swagger UI-তে user দেখতে পারবে:

```text id="t2t0m0"
Rise Together Mentoring Backend API
Version 1.0.0
Production API Documentation...
```

---

# 9. `contact`

```ts id="m0kj6p"
contact: {
  name: "API Support",
  email: "support@example.com",
},
```

Documentation viewer যেন support contact দেখতে পারে।

এটা API functionality-এর অংশ না।

এটা metadata।

---

# 10. `servers`

এটা খুব important।

```ts id="b4l14e"
servers: [
  {
    url: `${env.backendURL}/api/v1`,
    description: "Development Server",
  },
  {
    url: "/api/v1",
    description: "Relative Server URL",
  },
],
```

এখানে Swagger-কে বলা হচ্ছে:

> API request কোন base URL-এ যাবে?

---

# 11. Base URL বুঝো

Code:

```ts id="cr6qv4"
${env.backendURL}/api/v1
```

ধরো:

```env id="eyt5g5"
BACKEND_URL=http://localhost:5000
```

তাহলে Swagger server URL হবে:

```text id="vhqjv4"
http://localhost:5000/api/v1
```

এখন route:

```text id="vi5h9f"
/payment/init
```

এর সাথে combine হলে:

```text id="9g6q4e"
http://localhost:5000/api/v1/payment/init
```

---

# 12. দ্বিতীয় server কেন?

```ts id="4v8iur"
{
  url: "/api/v1",
  description: "Relative Server URL",
}
```

এটা relative URL।

মানে current host-এর সাথে:

```text id="2e5l0v"
/api/v1
```

use হবে।

এটা useful হতে পারে যখন Swagger production/deployment environment-এ একই host-এর API hit করবে।

তবে current project-এ দুইটা server রাখার দরকার আছে কি না সেটা deployment strategy-এর ওপর depend করে।

---

# 13. `components`

```ts id="u7v2a5"
components: {
```

এখানে reusable API definitions রাখা হয়।

Current project-এ two major sections:

```text id="b1c9u5"
securitySchemes
schemas
```

---

# 14. `securitySchemes`

```ts id="q8y8pi"
securitySchemes: {
  bearerAuth: {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
```

এখানে Swagger-কে বলা হচ্ছে:

> API authentication যদি Bearer Token / JWT হয়, তাহলে সেটা কীভাবে represent করবে?

Swagger UI-তে পরে `Authorize` button পাওয়া যেতে পারে।

---

# 15. কিন্তু important observation

এই project-এর বর্তমান route documentation-এ:

```yaml
security:
```

কোথাও apply করা হয়নি।

অর্থাৎ `bearerAuth` define করা হয়েছে, কিন্তু কোনো endpoint-এর সাথে attach করা হয়নি।

মানে:

```text id="l9f1bh"
Security scheme exists
        ✅

Endpoint protected as JWT
        ❌
```

এটা incomplete implementation-এর একটা example।

---

# 16. Security scheme define করলেই কি authentication কাজ করে?

**না।**

এটা খুব important।

Swagger-এর:

```yaml
bearerAuth:
```

শুধু documentation metadata।

Real authentication backend middleware-এ implement করতে হবে।

আর Swagger endpoint documentation-এ:

```yaml
security:
  - bearerAuth: []
```

দিলে Swagger UI জানবে যে এই endpoint JWT চায়।

---

# 17. `schemas`

তারপর:

```ts id="mkgp1q"
schemas: {
```

এখানে reusable response/data model রাখা হয়েছে।

Current project-এ:

```text id="e2y8ms"
ErrorResponse
SuccessResponse
```

দুটো schema আছে।

---

# 18. `ErrorResponse`

```ts id="q8jsy6"
ErrorResponse: {
  type: "object",
```

মানে error response-এর structure একটা object।

Properties:

```text id="2avf1b"
success
message
errorMessages
```

---

# 19. কেন schema দরকার?

ধরো frontend developer দেখতে চায়:

```json id="twh6tw"
{
  "success": false,
  "message": "Something went wrong",
  "errorMessages": [
    {
      "path": "email",
      "message": "Invalid email"
    }
  ]
}
```

Swagger schema দেখে বুঝতে পারবে response shape।

---

# 20. `SuccessResponse`

```ts id="qz3tzw"
SuccessResponse: {
  type: "object",
  properties: {
    success: { ... },
    message: { ... },
    data: { type: "object" },
  },
}
```

Conceptually:

```text id="s7dyvl"
{
  success: true,
  message: "...",
  data: {...}
}
```

---

# 21. একটা limitation এখানে আছে

```ts id="pa2m5r"
data: { type: "object" }
```

এটা খুব generic।

Swagger জানে না `data`-এর মধ্যে আসলে কী আছে।

যেমন payment init response:

```json id="gxv3cq"
{
  "orderId": "...",
  "transactionId": "...",
  "paymentUrl": "..."
}
```

Swagger যদি এটা explicitly document করত, frontend-এর জন্য অনেক বেশি helpful হতো।

Better reusable schema:

```yaml
PaymentInitResponse:
  type: object
  properties:
    orderId:
      type: string
    transactionId:
      type: string
    paymentUrl:
      type: string
```

---

# 22. এবার সবচেয়ে important অংশ — `apis`

```ts id="9s9hcn"
apis: [
  "./src/modules/**/*.ts",
  "./src/modules/**/*.js",
  "./dist/modules/**/*.js",
],
```

এটা আসলে Swagger-এর instruction:

> কোন files scan করবে?

---

# 23. কেন scan করতে হবে?

কারণ route file-এর মধ্যে comments আছে:

```ts id="prr5se"
/**
 * @openapi
 * /payment/init:
 *   post:
 *   ...
 */
```

Swagger-jsdoc এই comments খুঁজে বের করবে।

---

# 24. `@openapi` কী?

এটা magic comment না।

এটা `swagger-jsdoc`-কে signal দেয়:

> এই comment-এর ভিতরে OpenAPI documentation আছে।

Example:

```ts id="zt8fge"
/**
 * @openapi
 * /payment/init:
 *   post:
 *     summary: Initialize payment session
 */
```

---

# 25. JSDoc comment-এর ভিতরে YAML

এখানে documentation language হিসেবে YAML-style syntax use করা হচ্ছে।

যেমন:

```yaml
/payment/init:
  post:
    summary: Initialize payment session
```

এটার অর্থ:

```text id="sftutn"
/payment/init
      ↓
    POST
      ↓
Initialize payment session
```

---

# 26. `swaggerSpecs`

শেষে:

```ts id="8cmjvi"
export const swaggerSpecs =
  swaggerJSDoc(options);
```

এটা সবচেয়ে important line।

এর কাজ:

```text id="3pxvjh"
options
  +
route @openapi comments
       ↓
swaggerJSDoc()
       ↓
swaggerSpecs
```

`swaggerSpecs` হলো generated OpenAPI specification।

---

# 27. এখন app.ts-এ যাই

`src/app.ts`:

```ts id="vb0q3h"
import swaggerUI from "swagger-ui-express"
import { swaggerSpecs } from "./docs/swagger.js";
```

অর্থাৎ app এখন:

```text id="d66iv7"
Swagger UI package
+
Generated Swagger specification
```

দুটোই পেয়ে গেছে।

---

# 28. Swagger UI mount করা হচ্ছে

সবচেয়ে important line:

```ts id="u4w5a8"
app.use(
  "/api-docs",
  swaggerUI.serve,
  swaggerUI.setup(swaggerSpecs)
)
```

এখানে তিনটা জিনিস হচ্ছে।

---

# 29. `/api-docs`

Browser URL হবে:

```text id="qpbsh5"
http://localhost:PORT/api-docs
```

যদি port `5000` হয়:

```text id="mlbd9o"
http://localhost:5000/api-docs
```

---

# 30. `swaggerUI.serve`

এটা Swagger UI-এর static files serve করে।

যেমন:

```text id="0z7c6y"
HTML
CSS
JavaScript
```

---

# 31. `swaggerUI.setup(swaggerSpecs)`

এটা Swagger UI-কে বলছে:

> এই generated OpenAPI spec ব্যবহার করে documentation UI বানাও।

So:

```text id="qc1z3i"
swaggerSpecs
    ↓
swaggerUI.setup()
    ↓
Swagger webpage
```

---

# 32. Full Swagger startup flow

Server start হয়:

```text id="0db1l6"
server.ts
   ↓
app.ts
   ↓
import swaggerSpecs
   ↓
swagger.ts
   ↓
swaggerJSDoc(options)
   ↓
Read @openapi comments
   ↓
Generate OpenAPI spec
   ↓
swaggerUI.setup()
   ↓
/api-docs available
```

---

# 33. এবার Payment route-এ যাই

Payment route file:

```text id="7f70vf"
src/modules/payment/payment.route.ts
```

এখানেই endpoint-এর actual route এবং documentation পাশাপাশি রাখা হয়েছে।

এটা একটা nice approach।

কারণ:

```text id="91lnn3"
Route code
+
Route documentation
```

এক জায়গায় থাকে।

---

# 34. Payment tags

শুরুতে:

```ts id="7ha0pj"
/**
 * @openapi
 * tags:
 *   name: Payment
 *   description: SSLCommerz Payment Gateway endpoints
 */
```

এতে Swagger UI-তে একটা group তৈরি হবে:

```text id="4e98ap"
Payment
```

এর ভিতরে payment-related endpointগুলো দেখা যাবে।

---

# 35. Tag কেন?

ধরো project-এ:

```text id="08m6ye"
Auth
Payment
Redis
User
Customer
```

20-30টা endpoint থাকলে সব একসাথে messy হয়ে যাবে।

Tag দিয়ে:

```text id="r5q1f2"
Auth
  ├── register
  ├── login
  └── verify OTP

Payment
  ├── init
  ├── success
  ├── fail
  └── status
```

group করা যায়।

---

# 36. `payment/init` documentation

Actual route:

```ts id="2p0qdt"
router.post("/init", paymentController.initPayment);
```

Documentation:

```yaml
/payment/init:
  post:
```

এখানে একটা খুব important বিষয়:

Documentation path:

```text id="2jt4l4"
/payment/init
```

এখানে `/api/v1` লিখতে হয়নি।

কেন?

কারণ `servers` already বলছে:

```text id="xxhb1j"
/api/v1
```

তাই:

```text id="w3y8ys"
/api/v1
+
/payment/init
```

Swagger final URL তৈরি করতে পারে।

---

# 37. `summary`

```yaml
summary: Initialize payment session
```

এটা short description।

Swagger UI-তে endpoint-এর পাশে এটা দেখা যাবে।

---

# 38. `tags`

```yaml
tags: [Payment]
```

মানে এই endpoint Payment group-এর মধ্যে যাবে।

---

# 39. Request body documentation

```yaml
requestBody:
  required: true
```

এর অর্থ:

> এই API-তে body অবশ্যই দিতে হবে।

---

# 40. Content type

```yaml
content:
  application/json:
```

মানে frontend/backend request body JSON format-এ।

---

# 41. Schema

```yaml
schema:
  type: object
```

মানে request body একটা object।

---

# 42. Required fields

Current docs:

```yaml
required:
  - userId
  - amount
  - customerName
  - customerEmail
  - customerPhone
  - customerAddress
  - customerCity
  - customerPostCode
  - customerCountry
```

এটা frontend-এর জন্য খুব useful।

Swagger automatically দেখাবে কোন field required।

---

# 43. `properties`

Example:

```yaml
userId:
  type: string
  format: uuid
  example: "123e4567-e89b-12d3-a456-426614174000"
```

এখানে তিনটা জিনিস আছে।

### `type`

```text id="1st3d1"
string
```

### `format`

```text id="q1jktk"
uuid
```

### `example`

```text id="3u26ta"
123e4567-e89b-12d3-a456-426614174000
```

এটা frontend developer-কে exact expected format বুঝতে সাহায্য করে।

---

# 44. `amount`

```yaml
amount:
  type: number
  example: 500
```

মানে:

```text id="a3qz5j"
500
```

number।

এখানে Swagger documentation actual Zod validation-এর সাথে মোটামুটি aligned।

---

# 45. কিন্তু একটা important rule

Swagger documentation আর backend validation automatically linked না।

মানে:

```ts id="hyi1xy"
paymentSchema
```

আলাদা।

আর:

```yaml id="1q8yq2"
payment.route.ts
```

এর Swagger schema আলাদা।

তাই developer যদি validation change করে:

```ts
customerName min 3
```

থেকে:

```ts
customerName min 5
```

Swagger automatically জানবে না।

Documentation manually update করতে হবে।

---

# 46. এটাই current architecture-এর weakness

Current project:

```text id="l5c6a6"
Zod schema
     │
     │ separate
     ▼
Swagger schema
```

মানে একই তথ্য দুই জায়গায় লেখা হচ্ছে।

এতে drift হতে পারে।

---

# 47. Example drift

Backend validation:

```ts id="v0s7v3"
amount.min(10)
```

কিন্তু Swagger-এ:

```yaml
amount:
  type: number
```

minimum value mention করা হয়নি।

তাই Swagger user জানে না যে:

```text id="9pvqzv"
amount < 10
```

হলে backend reject করবে।

Better Swagger:

```yaml
amount:
  type: number
  minimum: 10
  example: 500
```

---

# 48. Response documentation

Current:

```yaml
responses:
  200:
    description: Payment initialized successfully, returns paymentUrl
```

এখানে শুধু description আছে।

কিন্তু response body-এর structure document করা হয়নি।

এটা একটা big improvement opportunity।

---

# 49. Better response documentation

Current backend response conceptually:

```json
{
  "success": true,
  "message": "Payment init successfully",
  "data": {
    "orderId": "...",
    "transactionId": "...",
    "paymentUrl": "..."
  }
}
```

Swagger-এ ideally এটা explicitly define করা উচিত।

যেমন:

```yaml
responses:
  200:
    description: Payment initialized successfully
    content:
      application/json:
        schema:
          $ref: '#/components/schemas/PaymentInitResponse'
```

---

# 50. `$ref` কী?

এটা reusable schema reference।

ধরো:

```yaml
PaymentInitResponse:
```

একবার define করলে:

```text id="u3q8ch"
payment/init
payment/retry
payment/recreate
```

সব জায়গায় reuse করা যাবে।

এতে duplicate documentation কমে।

---

# 51. Current project-এ `$ref` use হয়নি

এখন বেশিরভাগ endpoint:

```yaml
responses:
  200:
    description: ...
```

এই পর্যন্ত।

এটা basic documentation-এর জন্য enough, কিন্তু production-grade API docs-এর জন্য আরও detailed হওয়া দরকার।

---

# 52. Success endpoint

Current:

```yaml
/payment/success:
  post:
    summary: SSLCommerz payment success IPN / redirect callback
```

এখানে একটা good thing আছে:

> callback endpoint বলে clearly mention করা হয়েছে।

আর:

```yaml
application/x-www-form-urlencoded
```

ব্যবহার করা হয়েছে।

এটাও important।

কারণ external gateway callback JSON না হয়ে form-urlencoded হতে পারে।

---

# 53. কেন `application/x-www-form-urlencoded`?

Payment gateway request:

```text id="kq6ryb"
key=value&key=value
```

style হতে পারে।

Express-এ সেটা parse করার জন্য current `app.ts`-এ:

```ts id="3pwr6e"
app.use(
  express.urlencoded({
    extended: true
  })
)
```

আছে।

এখানে Payment + Swagger দুটো concept একসাথে connect হচ্ছে।

---

# 54. এটা খুব সুন্দর dependency chain

```text id="jbdl4j"
SSLCommerz
   ↓
application/x-www-form-urlencoded
   ↓
express.urlencoded()
   ↓
req.body
   ↓
payment.controller
```

অর্থাৎ route documentation শুধু documentation না; application parser-এর সাথে actual request format-এর সম্পর্ক আছে।

---

# 55. Success parameters

Swagger:

```yaml
tran_id:
  type: string

val_id:
  type: string

amount:
  type: string
```

এখানে frontend developer না, মূলত gateway integration বুঝতে সাহায্য করবে।

---

# 56. Fail endpoint documentation

```yaml
/payment/fail:
  post:
    summary: SSLCommerz payment failure callback
```

এর main job:

```text id="9yrt5q"
Gateway says payment failed
        ↓
Backend marks Payment FAILED
        ↓
Order FAILED
```

---

# 57. Weird thing — `/fail` এবং `/failed`

Repo-তে দুটো route আছে:

```text id="2dq3yx"
/payment/fail
/payment/failed
```

দুটোই একই controller:

```ts id="u3e2bg"
paymentController.failedPayment
```

এবং documentation-এ দুটোই describe করা হয়েছে।

এটা সম্ভবত compatibility/alias হিসেবে রাখা হয়েছে।

কিন্তু যদি project requirement না থাকে, একটা রাখা cleaner।

---

# 58. Cancel endpoint

```yaml
/payment/cancel:
```

Customer gateway payment cancel করলে callback।

এখানে status:

```text id="jma9e3"
CANCELLED
```

হবে।

---

# 59. Status endpoint

```yaml
/payment/status/{transactionId}:
  get:
```

এখানে `{transactionId}` special syntax।

এটা path parameter।

---

# 60. Path parameter কী?

Actual route:

```ts id="lz40k8"
router.get(
  "/status/:transactionId",
  paymentController.statusPayment
);
```

Express-এ:

```text id="r8f12l"
:transactionId
```

Swagger-এ:

```text id="0nzz30"
{transactionId}
```

দুটো একই concept।

---

# 61. Path parameter documentation

```yaml
parameters:
  - in: path
    name: transactionId
    required: true
    schema:
      type: string
```

এটা Swagger-কে বলে:

```text id="3w9mro"
URL-এর ভিতরে transactionId যাবে
```

যেমন:

```text id="b2t9ao"
/payment/status/TXN123456
```

---

# 62. Auth route-ও একই pattern

`auth.route.ts`-এ:

```yaml
/auth/register
/auth/login
/auth/getUser
/auth/update
/auth/delete
/auth/sendMail
/auth/send-otp
/auth/verify-otp
```

সব documented।

এতে বুঝতে পারো Swagger আলাদা controller file থেকে documentation বানাচ্ছে না।

**Route files-এর comments scan করছে।**

---

# 63. এটা architectural advantage

ধরো:

```text id="ggkpaq"
payment.route.ts
```

এখানে পাশাপাশি:

```ts
router.post("/init", ...)
```

এবং:

```yaml
@openapi
/payment/init
```

আছে।

তাই developer endpoint change করতে গেলে একই file-এ documentation-ও update করতে পারে।

---

# 64. কিন্তু একটা catch আছে

Current route:

```ts id="pqq4cm"
router.post("/init", ...)
```

Documentation:

```yaml
/payment/init:
```

এখানে manually matching রাখতে হচ্ছে।

যদি developer route করে:

```ts id="bwk5zd"
router.post("/start", ...)
```

কিন্তু Swagger comment update না করে:

```yaml
/payment/init:
```

রাখে:

```text id="q7f8b6"
Actual API = /payment/start
Swagger = /payment/init
```

হয়ে যাবে।

এটা documentation drift।

---

# 65. Swagger actual endpoint verify করে না

এটা মনে রাখা খুব important:

Swagger documentation একটা **description**।

এটা automatically Express-এর route definition inspect করে exact match নিশ্চিত করছে না।

তাই developer-এর discipline দরকার।

---

# 66. Swagger UI-তে কী দেখতে পাবে?

Server run করার পরে:

```bash
pnpm dev
```

তারপর browser:

```text id="ldq7a9"
http://localhost:5000/api-docs
```

ধরো port 5000।

Swagger UI-তে roughly:

```text id="a1c5q1"
Rise Together Mentoring Backend API
Version 1.0.0

Servers
  Development Server

Auth
  POST /auth/register
  POST /auth/login
  GET  /auth/getUser
  ...

Payment
  POST /payment/init
  POST /payment/success
  POST /payment/fail
  POST /payment/cancel
  GET  /payment/status/{transactionId}
```

---

# 67. “Try it out” কী?

Swagger UI-তে endpoint expand করলে:

```text id="jv2jrq"
Try it out
```

button থাকে।

এটা চাপলে form editable হবে।

যেমন Payment:

```json id="1m7c9z"
{
  "userId": "...",
  "amount": 500,
  ...
}
```

তারপর:

```text id="mkfcd2"
Execute
```

দিলে Swagger browser থেকেই API request পাঠাবে।

---

# 68. এটা frontend team-এর জন্য কেন useful?

তাদের backend developer-এর কাছ থেকে বারবার জিজ্ঞেস করতে হবে না:

> Body structure কী?

Swagger-এ:

```text id="2c3jtz"
Request body
Examples
Parameters
Responses
```

সব দেখতে পারে।

---

# 69. Swagger আর Postman-এর পার্থক্য

এই distinction class-এ অবশ্যই বলবে।

### Swagger

মূল focus:

```text id="0m87nj"
API documentation
+
Interactive testing
```

### Postman

মূল focus:

```text id="8g4h6w"
API testing
+
Collections
+
Environment
+
Automation
```

Swagger frontend/backend integration-এর জন্য excellent documentation tool।

Postman broader API testing workflow-এর জন্য বেশি powerful।

---

# 70. Swagger API call করলে backend flow বদলায়?

না।

Swagger শুধু আরেকটা client।

ধরো Frontend থেকে:

```text id="qon6hk"
POST /payment/init
```

যায়।

Swagger থেকেও:

```text id="j2j1wq"
POST /payment/init
```

যায়।

Backend-এর কাছে দুইটা আলাদা কিছু না।

```text id="3r0y1g"
Frontend
      \
       \
        → API
       /
Swagger
```

---

# 71. এটাকে খুব সহজভাবে শেখানো যায়

```text id="1dql47"
Swagger = একটা সুন্দর API client + documentation page
```

কিন্তু technically এর বড় অংশ হলো OpenAPI specification।

---

# 72. `servers` + route একসাথে

এটা frontend team-এর জন্য practical example:

Swagger:

```yaml
servers:
  - url: http://localhost:5000/api/v1
```

Route:

```yaml
/payment/init
```

Result:

```text id="mf4w6t"
http://localhost:5000/api/v1/payment/init
```

---

# 73. Auth example

Server:

```text id="2olstx"
http://localhost:5000/api/v1
```

Endpoint:

```text id="8rgg1c"
/auth/login
```

Final:

```text id="h2b5mu"
http://localhost:5000/api/v1/auth/login
```

---

# 74. Current docs-এর একটা important inconsistency

`swagger.ts`-এ `bearerAuth` define করা হয়েছে:

```yaml
bearerAuth
```

কিন্তু `auth.route.ts`-এর:

```text id="x8w2zg"
/auth/getUser
/auth/update
/auth/delete
```

এগুলোর docs-এ:

```yaml
security:
  - bearerAuth: []
```

নেই।

এতে Swagger UI ব্যবহারকারী জানবে না যে endpoint authentication চায়—even if backend later protected করা হয়।

---

# 75. Better protected endpoint example

ধরো `/auth/update` JWT লাগে:

```yaml
/auth/update:
  patch:
    summary: Update user profile
    tags: [Auth]
    security:
      - bearerAuth: []
```

এতে Swagger জানবে:

```text id="dn3h8n"
এই endpoint JWT protected
```

---

# 76. তাহলে “Authorize” button কেন আসবে?

কারণ `bearerAuth` define করা আছে:

```yaml
type: http
scheme: bearer
bearerFormat: JWT
```

যখন endpoint security-এর সাথে এটা use করবে, Swagger UI token input-এর জন্য helpful UI দেখাতে পারবে।

---

# 77. Current repo-এর Swagger architecture

এটা সবথেকে important diagram:

```text id="1s1bnx"
                 src/docs/swagger.ts
                         │
                         │ definition
                         │ + servers
                         │ + schemas
                         │ + security
                         │ + apis
                         ▼
                  swagger-jsdoc
                         │
                         │ scans
                         ▼
        ┌─────────────────────────────────┐
        │ src/modules/**/*.ts             │
        │                                 │
        │ auth.route.ts                   │
        │ payment.route.ts                │
        │ @openapi comments               │
        └─────────────────────────────────┘
                         │
                         ▼
                  swaggerSpecs
                         │
                         ▼
                       app.ts
                         │
                         ▼
              swaggerUI.setup(...)
                         │
                         ▼
                    /api-docs
                         │
                         ▼
                    Swagger UI
```

---

# 78. Part 1 + Part 2 + Part 3 একসাথে

এখন পুরো project-এর architecture বেশ clear:

```text id="w3b1v1"
                         Backend
                            │
       ┌────────────────────┼────────────────────┐
       │                    │                    │
       ▼                    ▼                    ▼
     Redis               Payment              Swagger
       │                    │                    │
       │                    │                    │
   ┌───┼───┐          ┌─────┼─────┐              │
   │   │   │          │     │     │              │
 Cache OTP Queue     Order Payment Gateway      Docs
   │   │   │          │     │     │              │
   └───┴───┘          └─────┴─────┘              │
                                                  │
                                       API documentation
                                                  │
                                                  ▼
                                               Frontend
```

---

# 79. Frontend team-এর জন্য Swagger-এর practical workflow

ধরো তারা Payment integrate করছে।

প্রথমে Swagger:

```text id="n3cytr"
Payment
```

open করবে।

তারপর:

```text id="8d9p5e"
/payment/init
```

open করবে।

দেখবে:

```text id="gq8b1n"
POST
Request Body
Required fields
Examples
Response
```

তারপর:

```text id="pw3cdw"
Try it out
```

দিয়ে backend test করতে পারবে।

এতে backend integration শুরু করার আগে API contract clear হয়।

---

# 80. নতুন endpoint add করলে কী করবে?

ধরো তুমি নতুন endpoint লিখলে:

```ts id="1v5y05"
router.get(
  "/payment/history",
  paymentController.paymentHistory
);
```

শুধু route লিখলেই Swagger-এ automatically সুন্দর documentation আসবে না।

তোমাকে `@openapi` comment লিখতে হবে।

---

# 81. Example new endpoint

Conceptually:

```ts id="wm9n2y"
/**
 * @openapi
 * /payment/history:
 *   get:
 *     summary: Get payment history
 *     tags: [Payment]
 *     responses:
 *       200:
 *         description: Payment history retrieved successfully
 */
router.get(
  "/history",
  paymentController.paymentHistory
);
```

এখন:

```text id="5x0f0t"
/payment/history
```

Swagger-এ show করবে।

---

# 82. কিন্তু আরও ভালো documentation কেমন?

শুধু:

```yaml
description: Payment history retrieved successfully
```

না দিয়ে response schema define করা ভালো।

যেমন:

```yaml
content:
  application/json:
    schema:
      type: object
```

তারপর fields:

```text id="r1m10t"
transactionId
amount
status
paidAt
```

---

# 83. Current project-এর biggest Swagger improvement

আমি এই project-এ প্রথমে response schemas improve করতাম।

বর্তমানে:

```text id="wr9y89"
SuccessResponse
   └── data: object
```

খুব generic।

Better:

```text id="3zcrwf"
PaymentInitResponse
PaymentStatusResponse
UserResponse
OTPResponse
ErrorResponse
```

তারপর `$ref` দিয়ে reuse।

---

# 84. দ্বিতীয় বড় improvement — request schema reuse

Current:

```text id="r8ip9p"
payment.route.ts
   └── manually defined body
```

এদিকে:

```text id="6w3bqx"
payment.validation.ts
   └── Zod schema
```

দুটো duplicate।

এখানে future-এ schema generation/tooling ব্যবহার করলে drift কমানো যায়।

যেমন architecture:

```text id="wl8bh6"
Zod schema
    ↓
OpenAPI schema generation
    ↓
Swagger
```

এতে একই definition দুইবার maintain করতে হয় না।

---

# 85. Third improvement — security

Current:

```text id="c8j3zy"
bearerAuth defined
```

কিন্তু endpoints-এ applied না।

Better:

```yaml
security:
  - bearerAuth: []
```

যেখানে authentication দরকার।

---

# 86. Fourth improvement — response status details

Current example:

```yaml
responses:
  200:
    description: ...
```

কিন্তু actual API errors হতে পারে:

```text id="2n5wz1"
400
401
404
500
```

Swagger-এ এগুলো document করলে frontend team error handling better বুঝবে।

---

# 87. Fifth improvement — actual examples

Frontend developer documentation দেখে দ্রুত integration করতে চাইলে example দরকার।

যেমন response:

```json id="2bo5zs"
{
  "success": true,
  "message": "Payment init successfully",
  "data": {
    "orderId": "abc",
    "transactionId": "TXN123",
    "paymentUrl": "https://..."
  }
}
```

এটা generic description-এর চেয়ে অনেক useful।

---

# 88. Sixth improvement — tags সব module-এ consistent করা

Current Swagger-এ `Auth` এবং `Payment` আছে।

Redis routes-এ `@openapi` নেই।

যদিও Redis module-এর API exist করে:

```text id="jp0e2g"
/redis/set
/redis/get/:key
/redis/delete/:key
/redis/dataTypes
```

Swagger-এ এগুলো documented না।

এটা একটা notable gap।

---

# 89. Redis-এর জন্য Swagger চাইলে

`redis.route.ts`-এ:

```ts id="09er8r"
/**
 * @openapi
 * tags:
 *   name: Redis
 *   description: Redis testing and data operations
 */
```

তারপর:

```text id="bky5w2"
/redis/set
/redis/get/{key}
/redis/delete/{key}
```

document করা যায়।

---

# 90. আরও একটা important issue — actual docs path scan

Current:

```ts id="3jv9qo"
"./src/modules/**/*.ts",
"./src/modules/**/*.js",
"./dist/modules/**/*.js",
```

Development-এ TypeScript source scan হবে।

Build-এর পরে dist scan করার intention আছে।

এটা reasonable।

কিন্তু production packaging/deployment-এর সময় নিশ্চিত হতে হবে যে expected files actually available এবং working directory থেকে glob path resolve করছে।

---

# 91. `src/modules/**/*.js` কেন?

Project TypeScript হলেও compiled output JS হবে।

Development:

```text id="8a3k3s"
src/modules/**/*.ts
```

Production/build:

```text id="7bnv2c"
dist/modules/**/*.js
```

এটা রাখার intention understandable।

---

# 92. `src/modules/**/*.js` কতটা দরকার?

Current repository source files `.ts`।

তাই:

```text id="2t2f0c"
src/modules/**/*.js
```

বর্তমানে সম্ভবত redundant।

কারণ source folder-এ actual `.js` files নেই।

---

# 93. Swagger-এ build-এর পরে কী হয়?

`pnpm build` করলে TypeScript compile হয়ে:

```text id="duv18j"
dist/
```

তৈরি হবে।

তারপর production runtime-এ source `.ts` নয়, compiled `.js` use হতে পারে।

তাই:

```text id="mue0u4"
./dist/modules/**/*.js
```

include করার চিন্তা এসেছে।

---

# 94. Full lifecycle of an OpenAPI comment

একটা single comment:

```ts id="v9f8r4"
/**
 * @openapi
 * /payment/status/{transactionId}:
 *   get:
 *     ...
 */
```

এর journey:

```text id="u4k9f5"
Comment
   ↓
swagger-jsdoc reads it
   ↓
YAML parsed
   ↓
OpenAPI JSON object
   ↓
swaggerSpecs
   ↓
swagger-ui-express
   ↓
Browser
```

এটাই Swagger implementation-এর heart।

---

# 95. Swagger নিজে controller call করে না

এটা খুব important।

Swagger UI শুধু request পাঠায়।

Actual execution:

```text id="u7i9m4"
Swagger UI
   ↓ HTTP request
Express
   ↓
Router
   ↓
Controller
   ↓
Service
   ↓
Database / Redis / SSLCommerz
```

অর্থাৎ Part 3 আসলে Part 1 + Part 2-এর ওপর বসে।

---

# 96. Example — Swagger দিয়ে Payment Init

User Swagger UI-তে:

```text id="y8mbt0"
POST /payment/init
```

click করল।

Body দিল:

```json id="wfy5mh"
{
  "userId": "...",
  "amount": 500,
  "customerName": "Test User",
  "customerEmail": "test@example.com",
  "customerPhone": "01700000000",
  "customerAddress": "Dhaka",
  "customerCity": "Dhaka",
  "customerPostCode": "1200",
  "customerCountry": "Bangladesh"
}
```

Execute।

তারপর:

```text id="jeo0v4"
Swagger
   ↓
POST /api/v1/payment/init
   ↓
Express
   ↓
payment.route
   ↓
payment.controller
   ↓
Zod validation
   ↓
payment.service
   ↓
Prisma
   ↓
SSLCommerz
   ↓
Response
   ↓
Swagger UI
```

এটা একদম same backend flow যা frontend app থেকেও হবে।

---

# 97. Swagger-এর সবচেয়ে important mental model

এটা মনে রাখো:

```text id="0j5s1v"
OpenAPI
   =
API-এর blueprint/documentation
```

আর:

```text id="5xk81k"
Swagger UI
   =
সেই blueprint-এর interactive website
```

আর:

```text id="i9qf0p"
swagger-jsdoc
   =
code comments থেকে blueprint বানানোর tool
```

---

# 98. এই repo-র exact file responsibilities

| File                                   | কাজ                                          |
| -------------------------------------- | -------------------------------------------- |
| `package.json`                         | Swagger dependencies                         |
| `src/docs/swagger.ts`                  | OpenAPI configuration + spec generation      |
| `src/app.ts`                           | Swagger UI `/api-docs` mount                 |
| `src/router/routes.ts`                 | `/api/v1` module registration                |
| `src/modules/auth/auth.route.ts`       | Auth API documentation                       |
| `src/modules/payment/payment.route.ts` | Payment API documentation                    |
| `src/modules/redis/redis.route.ts`     | Actual Redis routes, কিন্তু Swagger docs নেই |

---

# 99. Part 3-এর সবচেয়ে important flow

```text id="g8v4uv"
Developer writes route
       +
@openapi comment
       ↓
swagger-jsdoc
       ↓
swaggerSpecs
       ↓
swagger-ui-express
       ↓
/api-docs
       ↓
Frontend developer
       ↓
Understand API
       ↓
Try request
       ↓
Integrate API
```

---

# 100. তিনটা Part একসাথে frontend team-কে কীভাবে connect করবে

এখন পুরো teaching journey:

### Part 1 — Redis

```text id="l8h8ro"
Backend performance / temporary state
```

তারা শিখেছে:

```text
Cache
OTP
Queue
```

### Part 2 — Payment

```text id="2edh9n"
External service integration
```

তারা শিখেছে:

```text
Order
Payment
Gateway
Callback
Validation
Transaction
```

### Part 3 — Swagger

```text id="wz7d8m"
API contract + documentation
```

তারা শিখেছে:

```text
OpenAPI
Swagger
Request
Response
Parameter
Schema
Security
```

---

# 101. শেষের বড় picture

এই project-এর backendকে এভাবে ভাবো:

```text id="l3l2d5"
                       CLIENT
                         │
             ┌───────────┴───────────┐
             │                       │
          Frontend                Swagger
             │                       │
             └───────────┬───────────┘
                         │
                         ▼
                      Express
                         │
              ┌──────────┼──────────┐
              │          │          │
              ▼          ▼          ▼
            Auth       Payment     Redis
              │          │          │
              │          │          ├── Cache
              │          │          ├── OTP
              │          │          └── Queue
              │          │
              │          ├── Order
              │          ├── Payment
              │          └── SSLCommerz
              │
              ▼
           PostgreSQL
```

---

# 102. Team-কে শেষ পর্যন্ত যে কথাটা বলতে হবে

**Swagger কোনো আলাদা backend logic না।**

এটা এই API-এর documentation layer।

```text
Actual API:
Route → Controller → Service → DB/Redis/Gateway

Documentation:
Route comments → swagger-jsdoc → OpenAPI → Swagger UI
```

এই দুইটা parallel system:

```text id="y2r3lm"
                    Express API
                       │
              ┌────────┴────────┐
              │                 │
              ▼                 ▼
         Actual Logic       Documentation
              │                 │
              ▼                 ▼
       DB/Redis/Gateway    OpenAPI/Swagger
```

---

# 103. Current repo-এর Swagger verdict

**Current implementation শেখানোর জন্য ভালো, কিন্তু production-grade API documentation হিসেবে এখনও basic।**

সবচেয়ে useful improvements:

```text id="l9tq3x"
1. Response schemas বিস্তারিত করা
2. Zod validation আর OpenAPI definition-এর duplication কমানো
3. Protected endpoint-এ security apply করা
4. Error responses document করা
5. Payment response schema add করা
6. Redis endpoints document করা
7. Examples আরও complete করা
8. Route/documentation mismatch avoid করা
9. /fail ও /failed duplicate API clarify করা
10. Production server URL strategy clean করা
```

---

## Part 3 শেষ করার পর frontend developer-এর এই প্রশ্নগুলোর উত্তর দিতে পারা উচিত

```text id="3z5c8q"
Swagger কী?
OpenAPI কী?
swagger-jsdoc কী করে?
swagger-ui-express কী করে?
@openapi comment কেন?
servers কী?
tags কেন?
schema কী?
$ref কী?
path parameter কী?
requestBody কী?
response documentation কী?
securitySchemes কী?
security কী?
/api-docs কী?
Swagger আর actual API-এর relationship কী?
```

আর সবচেয়ে importantভাবে:

> **একটা নতুন Express route তৈরি করার পর কীভাবে সেটাকে Swagger-এ properly document করতে হয়—এটা তারা নিজেরা করতে পারবে।**

এই ৩টা part মিলিয়ে তোমাদের team এখন repo-র **Redis → Payment → Swagger** তিনটা feature শুধু “কীভাবে use করতে হয়” না, **কেন আছে, request flow কোথা থেকে কোথায় যায়, কোন file কেন দায়িত্ব নিয়েছে, এবং current implementation কোথায় improve করা যায়**—এই level-এ বুঝতে পারবে।
                                                                                       
