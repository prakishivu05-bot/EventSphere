import app from './app.js';
import sequelize from './config/database.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log('Connecting to MySQL Database via Sequelize...');
    // Attempt database verification
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Sync database schemas in development
    if (process.env.NODE_ENV === 'development') {
      // Sync structures without erasing database tables
      await sequelize.sync({ alter: true });
      console.log('Database schemas synced successfully.');
    }
  } catch (error) {
    console.error('--------------------------------------------------------');
    console.error('⚠️ WARNING: Database connection failed.');
    console.error(`Reason: ${error.message}`);
    console.warn('Starting Express service in mock/sandbox database mode.');
    console.error('--------------------------------------------------------');
  }

  app.listen(PORT, () => {
    console.log(`========================================================`);
    console.log(`🚀 EventSphere AI Backend running in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`📡 API Hub: http://localhost:${PORT}/api`);
    console.log(`🏥 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`========================================================`);
  });
};

startServer();
