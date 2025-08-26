import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool } from '@neondatabase/serverless';
import * as schema from './shared/schema';
import 'dotenv/config';

async function testConnection() {
  try {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const db = drizzle(pool, { schema });

    console.log('Testing database connection...');
    const result = await db.select().from(schema.users).limit(1);
    console.log('Connection successful! Found tables.');
    console.log('Sample user data:', result);
  } catch (error) {
    console.error('Database connection error:');
    console.error(error);
  } finally {
    process.exit(0);
  }
}

testConnection();
