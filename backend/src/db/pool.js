const dotenv = require('dotenv');

const { Pool } = require('pg');

dotenv.config();

const defaultConnection = 'postgres://postgres:postgres@localhost:5432/task_manager_dashboard';
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PG client', err);
  process.exit(-1);
});

module.exports = pool;