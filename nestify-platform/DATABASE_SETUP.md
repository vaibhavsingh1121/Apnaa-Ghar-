# Database Setup - Apnaa Ghar Platform

Complete guide for setting up PostgreSQL and Prisma ORM for the Apnaa Ghar Platform.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (copy and update .env)
cp .env.example .env
# Edit .env and update DATABASE_URL with your PostgreSQL credentials

# 3. Generate Prisma Client
npm run db:generate

# 4. Run migrations to create tables
npm run db:migrate

# 5. (Optional) Seed database with test data
npm run db:seed

# 6. Test the connection
npm run test:db

# 7. Start development server
npm run dev
```

## Environment Configuration

Update your `.env` file with PostgreSQL connection details:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/apnaa_ghar_dev?schema=public&connection_limit=10&pool_timeout=20"
```

### Connection String Parameters

- `postgres` - Username (default PostgreSQL user)
- `YOUR_PASSWORD` - Your PostgreSQL password
- `localhost:5432` - Host and port (5432 is default)
- `apnaa_ghar_dev` - Database name
- `connection_limit=10` - Max connections in pool
- `pool_timeout=20` - Connection timeout in seconds

**Note**: With Prisma 7, the database URL is configured in both `.env` and `prisma.config.ts`. The `prisma.config.ts` file reads from the environment variable automatically.

## Database Commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma Client from schema |
| `npm run db:migrate` | Create and apply new migration |
| `npm run db:push` | Push schema changes without migration |
| `npm run db:migrate:deploy` | Deploy migrations (production) |
| `npm run db:migrate:reset` | Reset database and reapply migrations |
| `npm run db:studio` | Open Prisma Studio (GUI) |
| `npm run db:seed` | Populate database with test data |
| `npm run test:db` | Test database connection |

## Creating the Database

### Windows

```powershell
# Open PowerShell as Administrator
psql -U postgres

# In psql shell:
CREATE DATABASE apnaa_ghar_dev;
\l  # List databases to verify
\q  # Quit
```

### macOS/Linux

```bash
# Create database
createdb -U postgres apnaa_ghar_dev

# Or using psql:
psql -U postgres
CREATE DATABASE apnaa_ghar_dev;
\q
```

## Running Migrations

### Initial Setup

```bash
# Create initial migration
npm run db:migrate
```

This will:
1. Create a `prisma/migrations` directory
2. Generate a migration file with SQL
3. Apply the migration to your database
4. Generate Prisma Client

### After Schema Changes

When you modify `prisma/schema.prisma`:

```bash
# Create new migration
npm run db:migrate
# Follow the prompts to name your migration
```

## Seeding the Database

The seed script creates test data:

```bash
npm run db:seed
```

**Test Accounts Created:**

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@apnaaghar.com | password123 |
| Admin | admin@apnaaghar.com | password123 |
| Landlord | landlord1@example.com | password123 |
| Landlord | landlord2@example.com | password123 |
| Tenant | tenant1@example.com | password123 |
| Tenant | tenant2@example.com | password123 |
| Food Vendor | vendor@example.com | password123 |

**Test Data Includes:**
- 3 Properties (2 PGs, 1 Apartment)
- 1 Food Vendor with 2 Meal Plans
- Property images, amenities, nearby places
- Sample reviews

## Testing the Connection

Run the connection test script:

```bash
npm run test:db
```

This script:
- Tests database connectivity
- Verifies Prisma Client
- Lists database tables
- Shows connection pool configuration
- Provides troubleshooting tips

## Prisma Studio

Launch the visual database editor:

```bash
npm run db:studio
```

Opens at `http://localhost:5555` - Browse and edit data visually.

## Connection Pooling

The application is configured with connection pooling for optimal performance:

### Development
- **connection_limit**: 10 connections
- **pool_timeout**: 20 seconds

### Production Recommendations
- Use external connection pooler (PgBouncer, Supabase Pooler)
- Increase connection_limit based on traffic
- Enable SSL: Add `sslmode=require` to connection string

Example production URL:
```env
DATABASE_URL="postgresql://user:pass@host:5432/nestify_prod?schema=public&connection_limit=100&pool_timeout=20&sslmode=require"
```

## Troubleshooting

### "Can't reach database server at localhost:5432"

**Cause**: PostgreSQL is not running or using different port.

**Solutions**:
```bash
# Windows - Check if PostgreSQL service is running
Get-Service postgresql*

# Start PostgreSQL (Windows)
Start-Service postgresql-x64-14

# macOS
brew services start postgresql@14

# Linux
sudo systemctl start postgresql
```

### "password authentication failed for user postgres"

**Cause**: Incorrect password in DATABASE_URL.

**Solutions**:
1. Verify password in `.env` file
2. Reset PostgreSQL password if needed:
   ```bash
   # As postgres user
   psql -U postgres
   ALTER USER postgres PASSWORD 'new_password';
   ```

### "database apnaa_ghar_dev does not exist"

**Cause**: Database not created yet.

**Solution**:
```bash
psql -U postgres
CREATE DATABASE apnaa_ghar_dev;
\q

# Then run migrations
npm run db:migrate
```

### "Prisma Client could not be found"

**Cause**: Prisma Client not generated.

**Solution**:
```bash
npm run db:generate
```

### "Migration ... was modified after it was applied"

**Cause**: Migration files were changed after deployment.

**Solutions**:
```bash
# Option 1: Mark as applied (if changes are safe)
npx prisma migrate resolve --applied "MIGRATION_NAME"

# Option 2: Reset (dev only - deletes data!)
npm run db:migrate:reset
```

### Connection Pool Exhausted

**Cause**: Too many open connections.

**Solutions**:
1. Reduce `connection_limit` in DATABASE_URL
2. Check for connection leaks in code
3. Use connection pooler (PgBouncer)
4. Ensure `prisma.$disconnect()` is called

## Production Deployment

### 1. Choose Database Host

**Recommended Options:**
- **Neon** - Serverless PostgreSQL with auto-scaling
- **Supabase** - PostgreSQL with built-in connection pooler
- **Railway** - Simple deployment with managed PostgreSQL
- **AWS RDS** - Enterprise-grade for large scale
- **DigitalOcean** - Cost-effective managed database

### 2. Configure Environment Variables

```env
# Production
DATABASE_URL="your-production-database-url?sslmode=require"
NEXTAUTH_SECRET="your-production-secret-minimum-32-characters"
NEXTAUTH_URL="https://yourdomain.com"
```

### 3. Deploy Migrations

```bash
# In your CI/CD pipeline or deployment script
npm run db:migrate:deploy
```

⚠️ **Never use `db:push` or `db:migrate:reset` in production!**

### 4. Connection Pooling (Production)

For serverless or high-traffic applications:

**Option A: PgBouncer**
```env
DATABASE_URL="postgresql://user:pass@pgbouncer-host:6432/db?pgbouncer=true"
```

**Option B: Prisma Accelerate**
```env
DATABASE_URL="prisma://accelerate.prisma-data.net/?api_key=YOUR_KEY"
```

**Option C: Supabase Pooler**
```env
DATABASE_URL="postgresql://user:pass@db.project.supabase.co:6543/postgres?pgbouncer=true"
```

## Schema Management

### Viewing Current Schema

```bash
# See schema in terminal
npx prisma db pull --print

# Open Studio to explore
npm run db:studio
```

### Making Schema Changes

1. Edit `prisma/schema.prisma`
2. Run migration:
   ```bash
   npm run db:migrate
   ```
3. Commit migration files:
   ```bash
   git add prisma/migrations
   git commit -m "Add new field to User model"
   ```

### Rolling Back Migrations (Development)

```bash
# Reset to a clean state
npm run db:migrate:reset

# Or manually undo last migration
# Delete the migration folder in prisma/migrations/
# Then run: npm run db:migrate
```

## Performance Optimization

### Indexing

The schema includes indexes on commonly queried fields:
- User: email, phone, role
- Property: landlordId, type, city, status
- All relationship foreign keys

### Query Optimization

```typescript
// Include related data to avoid N+1 queries
const properties = await prisma.property.findMany({
  include: {
    images: true,
    amenities: true,
    landlord: {
      select: { firstName: true, lastName: true, email: true }
    }
  }
});
```

### Connection Management

```typescript
// Always disconnect in API routes when done
export async function GET() {
  try {
    const data = await prisma.user.findMany();
    return Response.json(data);
  } finally {
    // Connection is returned to pool automatically
    // No need to call $disconnect in Next.js API routes
  }
}
```

## Backup and Recovery

### Creating Backups

```bash
# Dump database
pg_dump -U postgres apnaa_ghar_dev > backup.sql

# With compression
pg_dump -U postgres apnaa_ghar_dev | gzip > backup.sql.gz
```

### Restoring Backups

```bash
# From SQL file
psql -U postgres apnaa_ghar_dev < backup.sql

# From compressed file
gunzip -c backup.sql.gz | psql -U postgres apnaa_ghar_dev
```

### Automated Backups (Production)

Most managed database services provide automatic backups:
- AWS RDS: Automated daily snapshots
- Supabase: Daily backups with point-in-time recovery
- DigitalOcean: Daily automated backups

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Manual](https://www.postgresql.org/docs/)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
- [Connection Pooling Guide](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)

## Support

For issues:
1. Run `npm run test:db` for diagnostics
2. Check the troubleshooting section above
3. Review Prisma logs in development mode
4. Consult the [detailed guide](./prisma/README.md)
