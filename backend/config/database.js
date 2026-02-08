const mysql = require('mysql2/promise');
const config = require('./constants');
const logger = require('../utils/logger');

// Create connection pool
const pool = mysql.createPool({
  host: config.DB_HOST,
  user: config.DB_USER,
  password: config.DB_PASSWORD,
  database: config.DB_NAME,
  waitForConnections: true,
  connectionLimit: 20,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  charset: 'utf8mb4'
});

// Test connection
pool.getConnection()
  .then(connection => {
    logger.info('Database pool created successfully');
    connection.release();
  })
  .catch(err => {
    logger.error('Database pool creation failed:', err);
  });

module.exports = pool;