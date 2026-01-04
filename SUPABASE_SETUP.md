# 🚀 Supabase Setup Guide

This project is fully compatible with **Supabase**! Since Supabase uses PostgreSQL, everything works out of the box.

## ✅ Your Setup is Correct!

Your `.env` file should look like this:

```env
DATABASE_URL="postgresql://postgres.teycddjbokwxvhbdtcwm:Mh@09775171593@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
DATABASE_PROVIDER="postgresql"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3001"
PORT=3000
```

## 🔑 Getting Your Supabase Connection String

1. Go to your Supabase project dashboard
2. Navigate to **Settings** → **Database**
3. Copy the **Connection String** under "Connection pooling"
4. Use the **Transaction** mode (recommended for Prisma)
5. Replace `[YOUR-PASSWORD]` with your actual database password

## 📝 Important Notes for Supabase

### Connection Pooling
- Use the **pooler** URL (like `pooler.supabase.com`) for better connection management
- Prisma works best with the **Transaction** pooling mode

### Schema
- Supabase uses the `public` schema by default
- Prisma will automatically use `public` schema
- No need to specify `?schema=public` in the URL (but it won't hurt)

### DATABASE_PROVIDER
- The `DATABASE_PROVIDER="postgresql"` variable is **optional**
- Prisma automatically detects PostgreSQL from the URL
- You can include it for clarity/documentation

## 🚀 Setup Steps (Same as Regular Setup)

```bash
# 1. Install dependencies
npm install

# 2. Create .env file with your Supabase connection string
# (Copy the format above)

# 3. Generate Prisma client
npm run prisma:generate

# 4. Run migrations (creates tables in Supabase)
npm run prisma:migrate

# 5. (Optional) Seed database with sample data
npm run prisma:seed

# 6. Start the server
npm run start:dev
```

## 🔍 Verify Connection

After running migrations, you can verify in Supabase:

1. Go to **Table Editor** in Supabase dashboard
2. You should see all the tables created:
   - `users`
   - `suppliers`
   - `shops`
   - `products`
   - `categories`
   - `orders`
   - etc.

## ⚠️ Common Supabase Issues

### Connection Timeout
- Make sure you're using the **pooler** URL (not direct connection)
- Check that your IP is allowed in Supabase dashboard (Settings → Database → Connection pooling)

### Migration Errors
- Ensure you have the correct password in the connection string
- Check that your database user has proper permissions
- Supabase free tier has some limitations - check your plan

### Schema Conflicts
- If you see schema errors, make sure no existing tables conflict
- You can reset your database in Supabase dashboard (Settings → Database → Reset database)

## 🎉 You're All Set!

Once migrations are complete, your NestJS app will be connected to Supabase and ready to use!

