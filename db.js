const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'school_erp',
  port: process.env.MYSQL_PORT || 3306,
  ssl: process.env.MYSQL_SSL ? { rejectUnauthorized: false } : undefined,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const query = async (sql, params = []) => {
  return pool.promise().query(sql, params);
};

module.exports = { query, pool };
