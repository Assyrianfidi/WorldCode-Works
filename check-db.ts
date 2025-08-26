import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './shared/schema';
import dotenv from 'dotenv';

dotenv.config();

async function checkDatabase() {
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in environment variables');
    process.exit(1);
  }

  console.log('🔌 Testing database connection...');
  
  try {
    // Create a connection to the database
    const sql = neon(process.env.DATABASE_URL);
    const db = drizzle(sql, { schema });

    // Test the connection by querying the users table
    console.log('🔍 Checking if users table exists...');
    const result = await db.select().from(schema.users).limit(1);
    
    console.log('✅ Database connection successful!');
    console.log('📊 Users table exists with', result.length, 'records');
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(error);
    process.exit(1);
  }
}

checkDatabase().catch(console.error);
