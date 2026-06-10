# Nestify Platform - Database Setup Guide

This guide provides instructions for setting up PostgreSQL database and Prisma ORM for the Nestify Platform.

## Prerequisites

- PostgreSQL 14+ installed locally or access to a PostgreSQL instance
- Node.js 18+ installed
- Terminal/Command Prompt access

## Local Development Setup

### 1. Install PostgreSQL

**Windows:**
- Download from [PostgreSQL Official Website](https://www.postgresql.org/download/windows/)
- Run the installer and note your password
- Default port: 5432

**macOS:**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Development Database

Connect to PostgreSQL:
```bash
# Windows/macOS/Linux
psql -U postgres
```

Create the database:
```sql
CREATE DATABASE nestify_dev;
\q
```

### 3. Configure Environment Variables

Update `.env` file with your PostgreSQL credentials:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/nestify_dev?schema=public&connection_limit=10&pool_timeout=20"
```

Replace `YOUR_PASSWORD` with your actual PostgreSQL password.

### 4. Generate Prisma Client

Generate the Prisma Client based on your schema:

```bash
npm run db:generate
```

This command runs `prisma generate` and creates the Prisma Client in `node_modules/@prisma/client`.

### 5. Run Database Migrations

Create and apply migrations to set up your database schema:

```bash
npm run db:migrate
```

This will:
- Create a new migration file in `prisma/migrations/`
- Apply the migration to your database
- Automatically run `prisma generate`

**Alternative: Push schema without migration** (for rapid prototyping):
```bash
npm run db:push
```

### 6. Verify Database Connection

You can verify the setup by opening Prisma Studio:

```bash
npm run db:studio
```

This opens a browser-based GUI at `http://localhost:5555` to view and edit your database.

## Database Scripts Reference

| Script | Command | Description |
|--------|---------|-------------|
| Generate Client | `npm run db:generate` | Generate Prisma Client from schema |
| Push Schema | `npm run db:push` | Push schema to database without migration |
| Create Migration | `npm run db:migrate` | Create and apply new migration |
| Deploy Migrations | `npm run db:migrate:deploy` | Apply pending migrations (production) |
| Reset Database | `npm run db:migrate:reset` | Reset database and apply all migrations |
| Open Studio | `npm run db:studio` | Open Prisma Studio GUI |
| Seed Database | `npm run db:seed` | Run seed script to populate test data |

## Production Setup

### Using Managed PostgreSQL Services

**Recommended providers:**
- **Neon** (Serverless PostgreSQL with connection pooling)
- **Supabase** (PostgreSQL with built-in connection pooler)
- **Railway** (Easy PostgreSQL deployment)
- **AWS RDS** (Enterprise-grade PostgreSQL)
- **DigitalOcean Managed Database** (Affordable option)

### Connection Pooling for Production

For production environments with serverless or high-traffic applications, use connection pooling:

#### Option 1: PgBouncer (Recommended)

PgBouncer is a lightweight connection pooler for PostgreSQL.

1. Install PgBouncer on your server
2. Configure pool size and mode (transaction pooling recommended)
3. Update your connection string:

```env
DATABASE_URL="postgresql://postgres:password@pgbouncer-host:6432/nestify_prod?schema=public&pgbouncer=true"
```

#### Option 2: Prisma Data Proxy / Accelerate

Prisma Accelerate provides connection pooling and caching:

1. Sign up at [Prisma Accelerate](https://www.prisma.io/accelerate)
2. Get your connection string
3. Update your DATABASE_URL:

```env
DATABASE_URL="prisma://accelerate.prisma-data.net/?api_key=YOUR_API_KEY"
```

#### Option 3: Supabase Connection Pooler

If using Supabase, they provide built-in connection pooling:

```env
# Direct connection (for migrations)
DATABASE_URL="postgresql://postgres:password@db.project.supabase.co:5432/postgres"

# Pooled connection (for application)
DATABASE_URL="postgresql://postgres:password@db.project.supabase.co:6543/postgres?pgbouncer=true"
```

### Production Environment Variables

Create a `.env.production` file:

```env
DATABASE_URL="postgresql://username:password@production-host:5432/nestify_prod?schema=public&connection_limit=100&pool_timeout=20&sslmode=require"
NEXTAUTH_SECRET="your-production-secret-min-32-characters"
NEXTAUTH_URL="https://yourdomain.com"
```

### Deploying Migrations to Production

1. **Never use `prisma db push` in production!**
2. Always use migrations for production:

```bash
# Generate migration locally
npm run db:migrate

# Commit the migration files to git
git add prisma/migrations
git commit -m "Add initial migration"

# Deploy to production
npm run db:migrate:deploy
```

## Connection Pool Configuration

The Prisma Client is configured with connection pooling parameters in the connection string:

- `connection_limit=10` - Maximum connections in pool (adjust based on load)
- `pool_timeout=20` - Timeout in seconds for acquiring connection
- `pgbouncer=true` - Enable PgBouncer compatibility mode

### Recommended Pool Sizes

| Environment | connection_limit | Notes |
|-------------|------------------|-------|
| Development | 10 | Low concurrent requests |
| Staging | 20-50 | Medium load testing |
| Production (Serverless) | 1-5 per function | Avoid exhausting connections |
| Production (Traditional) | 50-100 | Based on concurrent users |

## Monitoring and Optimization

### Check Active Connections

```sql
SELECT count(*) FROM pg_stat_activity WHERE datname = 'nestify_dev';
```

### View Connection Details

```sql
SELECT pid, usename, application_name, client_addr, state 
FROM pg_stat_activity 
WHERE datname = 'nestify_dev';
```

### Optimize Query Performance

Enable query logging in `.env` for development:

```typescript
// Already configured in src/lib/prisma.ts
log: process.env.NODE_ENV === 'development' 
  ? ['query', 'error', 'warn'] 
  : ['error']
```

## Troubleshooting

### "Can't reach database server"

- Check PostgreSQL is running: `pg_isready`
- Verify credentials in `.env`
- Check firewall/network settings
- Ensure database exists

### "Too many connections"

- Reduce `connection_limit` in DATABASE_URL
- Implement connection pooling (PgBouncer)
- Check for connection leaks in your code

### Migration Conflicts

```bash
# Reset local database (caution: deletes all data)
npm run db:migrate:reset

# Or manually resolve conflicts
npx prisma migrate resolve --applied <migration-name>
```

### Prisma Client Out of Sync

```bash
# Regenerate Prisma Client
npm run db:generate

# If schema changed, create new migration
npm run db:migrate
```

## Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as template
2. **Use strong passwords** - Minimum 16 characters with mixed case, numbers, symbols
3. **Enable SSL in production** - Add `sslmode=require` to connection string
4. **Restrict database access** - Use firewall rules and IP whitelisting
5. **Regular backups** - Set up automated backup schedules
6. **Separate credentials** - Different users for app, migrations, and admin tasks
7. **Rotate credentials** - Change passwords periodically
8. **Monitor access logs** - Track database access and queries

## Useful Prisma Commands

```bash
# Format schema file
npx prisma format

# Validate schema
npx prisma validate

# View migration status
npx prisma migrate status

# Introspect existing database
npx prisma db pull

# See resolved migrations
npx prisma migrate resolve --help
```

## Next Steps

After completing database setup:

1. Verify connection: `npm run db:studio`
2. Run seed script (when available): `npm run db:seed`
3. Start development server: `npm run dev`
4. Test database operations in your application

## Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Connection Pooling Guide](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization/query-optimization-performance)
