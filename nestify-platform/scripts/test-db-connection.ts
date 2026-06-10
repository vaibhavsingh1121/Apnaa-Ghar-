#!/usr/bin/env ts-node

/**
 * Database Connection Test Script
 * 
 * This script tests the PostgreSQL database connection and verifies
 * that Prisma is correctly configured.
 * 
 * Usage: npm run test:db
 */

import { PrismaClient } from '@prisma/client';

// Prisma 7 workaround: pass empty log array as valid option
const prisma = new PrismaClient({ log: [] });

async function testConnection() {
  console.log('🔌 Testing database connection...\n');

  try {
    // Test 1: Basic connection
    console.log('1️⃣  Testing basic connection...');
    await prisma.$connect();
    console.log('   ✅ Successfully connected to database\n');

    // Test 2: Query test
    console.log('2️⃣  Testing database query...');
    const result = await prisma.$queryRaw`SELECT current_database(), current_user, version()`;
    console.log('   ✅ Query executed successfully');
    console.log('   📊 Database info:', result);
    console.log('');

    // Test 3: Check tables
    console.log('3️⃣  Checking database tables...');
    const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename
    `;
    
    if (tables.length === 0) {
      console.log('   ⚠️  No tables found. Run migrations first:');
      console.log('      npm run db:migrate\n');
    } else {
      console.log(`   ✅ Found ${tables.length} tables:`);
      tables.forEach((table: { tablename: string }) => {
        console.log(`      - ${table.tablename}`);
      });
      console.log('');
    }

    // Test 4: Test Prisma Client
    console.log('4️⃣  Testing Prisma Client...');
    const userCount = await prisma.user.count();
    console.log(`   ✅ Prisma Client working. Users in database: ${userCount}\n`);

    // Test 5: Connection pool info
    console.log('5️⃣  Connection pool configuration:');
    const dbUrl = process.env.DATABASE_URL || '';
    const poolConfig = {
      hasConnectionLimit: dbUrl.includes('connection_limit'),
      hasPoolTimeout: dbUrl.includes('pool_timeout'),
      hasPgBouncer: dbUrl.includes('pgbouncer'),
    };
    console.log('   📊 Pool settings:', poolConfig);
    console.log('');

    console.log('✅ All tests passed! Database is ready.\n');
    
    if (userCount === 0) {
      console.log('💡 Tip: Seed the database with test data:');
      console.log('   npm run db:seed\n');
    }

  } catch (error) {
    console.error('❌ Database connection test failed!\n');
    
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('');
      
      // Provide helpful error messages
      if (error.message.includes('ECONNREFUSED')) {
        console.error('💡 Troubleshooting:');
        console.error('   1. Make sure PostgreSQL is running');
        console.error('   2. Check the DATABASE_URL in your .env file');
        console.error('   3. Verify the host and port are correct\n');
      } else if (error.message.includes('password authentication failed')) {
        console.error('💡 Troubleshooting:');
        console.error('   1. Check your PostgreSQL password in .env');
        console.error('   2. Verify the username is correct\n');
      } else if (error.message.includes('database') && error.message.includes('does not exist')) {
        console.error('💡 Troubleshooting:');
        console.error('   1. Create the database first:');
        console.error('      psql -U postgres');
        console.error('      CREATE DATABASE apnaa_ghar_dev;');
        console.error('   2. Then run migrations:');
        console.error('      npm run db:migrate\n');
      } else if (error.message.includes('Prisma Client')) {
        console.error('💡 Troubleshooting:');
        console.error('   1. Generate Prisma Client:');
        console.error('      npm run db:generate\n');
      }
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testConnection();
