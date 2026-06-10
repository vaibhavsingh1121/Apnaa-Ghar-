# Getting Started with Apnaa Ghar Platform

This guide will help you complete the foundation setup and start development.

## Prerequisites Checklist

Before proceeding, ensure you have:

- ✅ Node.js 18+ installed
- ✅ PostgreSQL 14+ installed and running
- ⏳ PostgreSQL database created
- ⏳ Environment variables configured

## Step-by-Step Setup Guide

### Step 1: Install PostgreSQL (If Not Already Installed)

#### Windows:
1. Download from: https://www.postgresql.org/download/windows/
2. Run installer (remember the password you set!)
3. Default port: 5432

#### macOS:
```bash
brew install postgresql@14
brew services start postgresql@14
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 2: Create Database

Open your terminal and run:

```bash
# Connect to PostgreSQL
psql -U postgres

# In the psql shell, create database
CREATE DATABASE apnaa_ghar_dev;

# Verify it was created
\l

# Exit psql
\q
```

**Note:** If you get "psql: command not found", add PostgreSQL to your PATH or use the full path to psql.

### Step 3: Configure Environment Variables

1. Open the `.env` file in the project root
2. Update the `DATABASE_URL` with your PostgreSQL password:

```env
# Replace 'password' with your actual PostgreSQL password
DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD@localhost:5432/apnaa_ghar_dev?schema=public&connection_limit=10&pool_timeout=20"
```

**Example:**
```env
# If your password is "mypass123"
DATABASE_URL="postgresql://postgres:mypass123@localhost:5432/apnaa_ghar_dev?schema=public&connection_limit=10&pool_timeout=20"
```

### Step 4: Generate Prisma Client

This creates the TypeScript client for database access:

```bash
npm run db:generate
```

**Expected output:**
```
✔ Generated Prisma Client
```

### Step 5: Run Database Migrations

This creates all tables in your database:

```bash
npm run db:migrate
```

**What happens:**
1. Prisma creates a migration file in `prisma/migrations/`
2. It prompts you to name the migration (e.g., "initial_schema")
3. It applies the migration to your database
4. All 28 models become database tables

**Expected output:**
```
Prisma schema loaded from prisma/schema.prisma
Datasource "db": PostgreSQL database "apnaa_ghar_dev"

✔ Enter a name for the new migration: › initial_schema
Applying migration `20240115_initial_schema`

The following migration(s) have been created and applied from new schema changes:

migrations/
  └─ 20240115_initial_schema/
    └─ migration.sql

✨  Done in 2.3s.
```

### Step 6: Seed Development Data

This populates your database with test data:

```bash
npm run db:seed
```

**What's created:**
- 1 Super Admin
- 1 Admin
- 2 Landlords
- 2 Tenants
- 1 Food Vendor
- 3 Sample properties
- 2 Meal plans
- Sample reviews

**Expected output:**
```
🌱 Starting database seed...
🗑️  Clearing existing data...
👤 Creating Super Admin...
👤 Creating Admin...
🏠 Creating Landlords...
🎓 Creating Tenants...
🍽️  Creating Food Vendors...
🏢 Creating Properties...
📷 Adding Property Images...
✨ Adding Property Amenities...
📍 Adding Nearby Places...
🍱 Creating Meal Plans...
⭐ Creating Reviews...
✅ Database seeded successfully!
```

### Step 7: Verify Setup

Test that everything is working:

```bash
# Test database connection
npm run test:db
```

**Expected output:**
```
🔌 Testing database connection...

1️⃣  Testing basic connection...
   ✅ Successfully connected to database

2️⃣  Testing database query...
   ✅ Query executed successfully

3️⃣  Checking database tables...
   ✅ Found 28 tables:
      - User
      - Property
      - PropertyImage
      ... (and 25 more)

4️⃣  Testing Prisma Client...
   ✅ Prisma Client working. Users in database: 7

✅ All tests passed! Database is ready.
```

### Step 8: Explore Your Database (Optional)

Open Prisma Studio - a visual database browser:

```bash
npm run db:studio
```

This opens at http://localhost:5555 where you can:
- View all tables
- Browse seed data
- Edit records (during development)
- Test queries

### Step 9: Start Development Server

```bash
npm run dev
```

The application will be available at: **http://localhost:3000**

**Expected output:**
```
▲ Next.js 16.2.7 (Turbopack)
- Local:        http://localhost:3000
- Network:      http://192.168.1.x:3000

✓ Ready in 741ms
```

## Test Credentials

After seeding, you can use these accounts for testing:

| Role | Email | Password | Purpose |
|------|-------|----------|---------|
| Super Admin | superadmin@apnaaghar.com | password123 | Full platform access |
| Admin | admin@apnaaghar.com | password123 | Property/vendor verification |
| Landlord | landlord1@example.com | password123 | Property management |
| Landlord | landlord2@example.com | password123 | Property management |
| Tenant | tenant1@example.com | password123 | Browse properties |
| Tenant | tenant2@example.com | password123 | Browse properties |
| Food Vendor | vendor@example.com | password123 | Meal plan management |

## Troubleshooting

### Issue: "Can't reach database server at localhost:5432"

**Solution:**
1. Check if PostgreSQL is running:
   ```bash
   # Windows
   Get-Service postgresql*
   
   # macOS
   brew services list
   
   # Linux
   sudo systemctl status postgresql
   ```

2. Start PostgreSQL if it's not running (see Step 1)

### Issue: "password authentication failed for user postgres"

**Solution:**
- Your DATABASE_URL password is incorrect
- Update `.env` with the correct password
- Run `npm run db:generate` again

### Issue: "database apnaa_ghar_dev does not exist"

**Solution:**
```bash
psql -U postgres
CREATE DATABASE apnaa_ghar_dev;
\q
```

### Issue: "Prisma Client could not be found"

**Solution:**
```bash
npm run db:generate
```

### Issue: "Migration failed" or "already exists"

**Solution:**
```bash
# Reset database (WARNING: Deletes all data!)
npm run db:migrate:reset

# Then seed again
npm run db:seed
```

## What's Next?

After completing these steps, you're ready for **Phase 2: Authentication**.

### Verify Phase 1 is Complete:

```bash
# Run all verification checks
npm run test:db      # Should pass all tests
npm run build        # Should build successfully
npm run dev          # Should start without errors
```

### Mark Tasks as Complete

In your task tracking, mark these as done:
- ✅ Task 5: Run initial database migration and seed development data
- ✅ Task 8: Checkpoint - Verify project foundation

### Next Steps (Phase 2):

1. **NextAuth.js Setup** - Authentication framework
2. **User Registration** - Forms for all 5 roles
3. **Email Verification** - SendGrid/SES integration
4. **Password Reset** - Secure token-based flow
5. **Auth UI Components** - Login, register pages

## Quick Reference Commands

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Production build
npm run lint                   # Run ESLint
npm run format                 # Format code with Prettier

# Database
npm run db:generate            # Generate Prisma Client
npm run db:migrate             # Create and apply migration
npm run db:push                # Quick schema push (no migration)
npm run db:studio              # Open Prisma Studio
npm run db:seed                # Seed test data
npm run test:db                # Test connection

# Testing
npm test                       # Run tests
npm run test:watch             # Watch mode
npm run test:coverage          # Coverage report
```

## File Storage Configuration (Optional)

If you want to enable file uploads, configure one of these:

### AWS S3:
```env
STORAGE_PROVIDER="aws-s3"
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="apnaa-ghar-uploads"
```

### Cloudinary:
```env
STORAGE_PROVIDER="cloudinary"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

**Note:** Storage is configured but not required for Phase 2 development.

## Documentation

- **SETUP.md** - Detailed setup documentation
- **DATABASE_SETUP.md** - Database configuration guide
- **THEME.md** - Design system and theming
- **STORAGE_SERVICE_README.md** - File storage guide
- **prisma/README.md** - Prisma ORM details

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review the detailed documentation files
3. Run `npm run test:db` for diagnostics
4. Check that PostgreSQL is running
5. Verify `.env` configuration

## Success Indicators

You're ready to proceed when:
- ✅ `npm run test:db` passes all checks
- ✅ `npm run dev` starts without errors
- ✅ You can view data in Prisma Studio
- ✅ You can login with test credentials (after Phase 2)
- ✅ All 28 database tables exist

---

**Current Status:** Phase 1 Foundation - 13/13 tasks complete
**Next Phase:** Phase 2 Authentication - 0/6 tasks complete

Let's build something amazing! 🚀
