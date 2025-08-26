const { Pool } = require('pg');
require('dotenv').config();

async function testNeonConnection() {
  console.log('Testing Neon database connection...');
  
  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL is not set in environment variables');
    process.exit(1);
  }

  // Mask the password in the connection string for logging
  const maskedUrl = process.env.DATABASE_URL.replace(/:([^:]*?)@/, ':***@');
  console.log('Using DATABASE_URL:', maskedUrl);
  
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    const client = await pool.connect();
    console.log('✅ Successfully connected to Neon database');
    
    // Check if users table exists
    const tablesRes = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('\n📋 Database tables:');
    console.table(tablesRes.rows);
    
    if (tablesRes.rows.some(row => row.table_name === 'users')) {
      try {
        const usersRes = await client.query('SELECT * FROM users LIMIT 5');
        console.log('\n👥 Users (first 5 records):');
        console.table(usersRes.rows);
      } catch (err) {
        console.error('❌ Error querying users table:');
        console.error(err);
      }
    } else {
      console.log('\nℹ️ Users table does not exist. Would you like to create it?');
    }
    
    client.release();
  } catch (err) {
    console.error('❌ Error connecting to Neon database:');
    console.error(err);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

testNeonConnection();
