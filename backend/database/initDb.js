const { initSchema } = require('./db');
const { seedDatabase } = require('./seedData');

function initializeDatabase() {
  initSchema();
  seedDatabase();
  console.log('BODYVERSE SQLite database initialized and seeded successfully.');
}

if (require.main === module) {
  initializeDatabase();
}

module.exports = { initializeDatabase };
