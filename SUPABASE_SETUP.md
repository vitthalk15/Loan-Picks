# Supabase Connection Setup for Vercel

## Issue: Database Connection Failed (503 Error)

If you're seeing "Database connection failed" errors on Vercel, you need to use **connection pooling** for Supabase in serverless environments.

## Solution: Update DATABASE_URL in Vercel

### Option 1: Use Connection Pooling URL (Recommended)

1. Go to your Supabase Dashboard
2. Navigate to **Project Settings** → **Database**
3. Under **Connection string**, select **Connection pooling** tab
4. Copy the **URI** connection string (it uses port **6543** instead of 5432)
5. Update the `DATABASE_URL` in Vercel:
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Update `DATABASE_URL` with the connection pooling URL

**Format:**
```
postgresql://postgres:[PASSWORD]@[PROJECT-REF].supabase.co:6543/postgres?pgbouncer=true
```

### Option 2: Add Connection Pooling Parameters

If you're using the direct connection (port 5432), add these parameters:

```
postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?pgbouncer=true&connection_limit=1
```

## Current DATABASE_URL Format

Your current URL:
```
postgresql://postgres:ZjJ0HpKJjOfrnPwm@db.tgwkuoivpaunigqkysqp.supabase.co:5432/postgres
```

**Should be changed to (Connection Pooling):**
```
postgresql://postgres:ZjJ0HpKJjOfrnPwm@db.tgwkuoivpaunigqkysqp.supabase.co:6543/postgres?pgbouncer=true
```

**OR with parameters:**
```
postgresql://postgres:ZjJ0HpKJjOfrnPwm@db.tgwkuoivpaunigqkysqp.supabase.co:5432/postgres?pgbouncer=true&connection_limit=1
```

## Steps to Fix

1. **Get Connection Pooling URL from Supabase:**
   - Dashboard → Settings → Database → Connection pooling → URI

2. **Update in Vercel:**
   - Vercel Dashboard → Project → Settings → Environment Variables
   - Edit `DATABASE_URL`
   - Paste the connection pooling URL
   - Save and redeploy

3. **Verify:**
   - After redeploy, try signing up/login again
   - Check Vercel function logs if issues persist

## Why Connection Pooling?

Vercel uses serverless functions that create new connections for each request. Supabase's direct connection (port 5432) has connection limits that can be exceeded. Connection pooling (port 6543) manages connections efficiently for serverless environments.

