const { Pool } = require('pg');
require('dotenv').config();

async function testConnection() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL database');
    
    // Check if users table exists
    const res = await client.query(
      "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')"
    );
    
    console.log('📊 Users table exists:', res.rows[0].exists);
    
    if (res.rows[0].exists) {
      const users = await client.query('SELECT * FROM users LIMIT 5');
      console.log('👥 Sample users:', users.rows);
    }
    
    client.release();
  } catch (err) {
    console.error('❌ Error connecting to database:');
    console.error(err);
  } finally {
    await pool.end();
  }
}

testConnection();
