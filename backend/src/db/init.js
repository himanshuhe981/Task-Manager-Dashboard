const fs = require('fs');
const path = require('path');
const pool = require('./pool');

const runMigrations = async () => {
  const migrationsPath = path.join(__dirname, 'migrations.sql');
  const sql = fs.readFileSync(migrationsPath, 'utf-8');
  await pool.query(sql);
};

module.exports = {
  runMigrations,
};

