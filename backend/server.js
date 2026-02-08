const app = require('./app');
const config = require('./config/constants');
const logger = require('./utils/logger');
const database = require('./config/database');

const PORT = config.PORT || 3000;

// Test database connection
database.getConnection()
  .then(connection => {
    connection.release();
    logger.info('✅ Database connected successfully');
  })
  .catch(err => {
    logger.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });

const server = app.listen(PORT, () => {
  logger.info(`🚀 URL Shortener Pro running on port ${PORT}`);
  logger.info(`🌐 Access dashboard at: http://localhost:${PORT}/admin`);
  logger.info(`🔑 Admin credentials - Username: admin, Password: admin123`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, closing server...');
  server.close(() => {
    database.end();
    process.exit(0);
  });
});

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  server.close(() => {
    database.end();
    process.exit(1);
  });
});

module.exports = server;