import { Pool } from 'pg';
import 'dotenv/config';

async function testPgConnection() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    const client = await pool.connect();
    console.log('Successfully connected to PostgreSQL database');
    
    // Check if users table exists
    const result = await client.query(
      "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')"
    );
    console.log('Users table exists:', result.rows[0].exists);
    
    client.release();
  } catch (error) {
    console.error('Error connecting to PostgreSQL:', error);
  } finally {
    await pool.end();
  }
}

testPgConnection();
