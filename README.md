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
