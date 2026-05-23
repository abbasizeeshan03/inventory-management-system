const { Pool } = require('pg');

// This configures the connection to your local PostgreSQL database
const pool = new Pool({
  user: 'postgres',          // Your default PostgreSQL username
  host: 'localhost',          // Since it's running on your computer [cite: 16]
  database: 'inventory_db',   // The database name we just made in pgAdmin
  password: 'zeeshan', // CHANGE THIS to your actual PostgreSQL password!
  port: 5432,                 // Default PostgreSQL port
});

module.exports = pool;