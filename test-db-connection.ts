import { Pool } from 'pg';
import 'dotenv/config';

async function testConnection() {
  console.log('Testing database connection...');
  
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in environment variables');
    process.exit(1);
  }

  console.log('Using DATABASE_URL:', process.env.DATABASE_URL.replace(/:([^:]*?)@/, ':***@'));
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    const client = await pool.connect();
    console.log('✅ Successfully connected to PostgreSQL database');
    
    // Check if users table exists
    const res = await client.query(
      "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')"
    );
    
    console.log('📊 Users table exists:', res.rows[0].exists);
    
    if (res.rows[0].exists) {
      try {
        const users = await client.query('SELECT * FROM users LIMIT 5');
        console.log('👥 Sample users:', users.rows);
      } catch (err) {
        console.error('❌ Error querying users table:');
        console.error(err);
      }
    }
    
    client.release();
  } catch (err) {
    console.error('❌ Error connecting to database:');
    console.error(err);
  } finally {
    await pool.end();
  }
}

testConnection().catch(console.error);
