# 🚀 Setup Instructions

## Required Commands (Run in Order)

### 1. Install Dependencies

```bash
npm install
```

**Why?** Downloads all required packages (NestJS, Prisma, etc.)

---

### 2. Create Environment File

```bash
# Copy the example file (if it exists)
cp .env.example .env
```

Then edit `.env` and add your database credentials:

**For Supabase (recommended):**

```env
DATABASE_URL="postgresql://postgres.xxxxx:your-password@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
DATABASE_PROVIDER="postgresql"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3001"
PORT=3000
```

**For Local PostgreSQL:**

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ordering_app?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3001"
PORT=3000
```

**Why?** The app needs database connection and JWT secret to work.

> **Note:** The `DATABASE_PROVIDER` variable is optional (Prisma detects it from the URL), but you can include it for clarity.

---

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

**Why?** Generates TypeScript types from your Prisma schema.

---

### 4. Create Database Tables

```bash
npm run prisma:migrate
```

**Why?** Creates all database tables (users, suppliers, shops, products, orders, etc.)

---

### 5. (Optional) Seed Database

```bash
npm run prisma:seed
```

**Why?** Adds sample data (admin user, supplier, shop, products) for testing.

---

### 6. Start the Server

```bash
npm run start:dev
```

**Why?** Starts the development server with hot-reload.

---

## ✅ After Setup

Once running, you can:

- Access API: `http://localhost:3000/api`
- View Swagger Docs: `http://localhost:3000/api/docs`
- Test Health: `http://localhost:3000/api/health`

---

## 🔄 Daily Development

After initial setup, you usually only need:

```bash
npm run start:dev
```

The database and Prisma client are already set up, so the app will start automatically.

---

## ⚠️ Common Issues

**"Cannot find module '@prisma/client'"**
→ Run: `npm run prisma:generate`

**"Database connection error"**
→ Check your `.env` file has correct `DATABASE_URL`

**"Port already in use"**
→ Change `PORT` in `.env` or kill the process using port 3000
