const dotenv = require('dotenv');
const app = require('./app');
const { runMigrations } = require('./db/init');

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await runMigrations();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to initialize database', error);
    process.exit(1);
  }
};

startServer();

