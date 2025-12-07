# Database Migration Instructions

## Issue: Tables Don't Exist

The error shows that the database tables (`User`, `Product`, `ChatMessage`) don't exist in your Supabase database. You need to create them.

## Solution: Run SQL Migration in Supabase

### Option 1: Run SQL in Supabase Dashboard (Recommended)

1. **Go to Supabase Dashboard:**
   - Open your Supabase project
   - Navigate to **SQL Editor** (left sidebar)

2. **Run the Migration SQL:**
   - Open the file `prisma/migrations/init_migration.sql`
   - Copy all the SQL content
   - Paste it into the Supabase SQL Editor
   - Click **Run** or press `Ctrl+Enter`

3. **Verify Tables Created:**
   - Go to **Table Editor** in Supabase
   - You should see three tables: `User`, `Product`, and `ChatMessage`

### Option 2: Use Prisma Migrate (Requires Direct Connection)

If you want to use Prisma migrations, you need to:

1. **Get Direct Connection URL (not pooler):**
   - Supabase Dashboard → Settings → Database
   - Under "Connection string", select **Direct connection** (not Connection pooling)
   - Copy the URI (uses port 5432, but different host)

2. **Run Migration Locally:**
   ```bash
   # Set the direct connection URL temporarily
   $env:DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?sslmode=require"
   
   # Create and apply migration
   npx prisma migrate dev --name init
   ```

3. **Important:** Use the direct connection URL only for migrations, not for your application!

## After Migration

Once the tables are created:

1. **Verify in Vercel:**
   - Your application should now work
   - Try signing up/login again

2. **Optional - Seed Data:**
   - You can run `npx prisma db seed` to add sample products (if seed script exists)

## Quick SQL to Run

Copy and paste this into Supabase SQL Editor:

```sql
-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "display_name" TEXT,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "bank" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "rate_apr" DECIMAL(65,30) NOT NULL,
    "min_income" DECIMAL(65,30) NOT NULL,
    "min_credit_score" INTEGER NOT NULL,
    "tenure_min_months" INTEGER NOT NULL DEFAULT 6,
    "tenure_max_months" INTEGER NOT NULL DEFAULT 60,
    "processing_fee_pct" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "prepayment_allowed" BOOLEAN NOT NULL DEFAULT true,
    "disbursal_speed" TEXT NOT NULL DEFAULT 'standard',
    "docs_level" TEXT NOT NULL DEFAULT 'standard',
    "summary" TEXT,
    "faq" JSONB DEFAULT '[]',
    "terms" JSONB DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "productId" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
```

## Notes

- The pooler connection (port 5432 with pooler host) doesn't support migrations
- Use direct connection for migrations, pooler for application
- After running the SQL, your Vercel app should work immediately

