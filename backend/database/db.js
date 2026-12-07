const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { DB_PATH } = require('../config/env');

let dbInstance = null;

/**
 * Returns a singleton SQLite DatabaseSync connection with foreign keys enabled.
 */
function getDb() {
  if (!dbInstance) {
    const dbDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  }
  return dbInstance;
}

/**
 * Creates all required BODYVERSE tables and indexes if they do not exist.
 */
function initSchema() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      height REAL,
      weight REAL,
      activity_level TEXT DEFAULT 'moderate',
      food_habits TEXT DEFAULT 'balanced',
      onboarding_completed INTEGER DEFAULT 0,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lifestyle_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      sleep_hours REAL NOT NULL DEFAULT 7,
      daily_steps INTEGER NOT NULL DEFAULT 0,
      water_intake REAL NOT NULL DEFAULT 2,
      exercise_minutes INTEGER NOT NULL DEFAULT 0,
      screen_time REAL NOT NULL DEFAULT 4,
      stress_level TEXT NOT NULL DEFAULT 'Moderate',
      food_habits TEXT DEFAULT 'Balanced meals',
      physical_activity_level TEXT DEFAULT 'Moderate',
      notes TEXT DEFAULT '',
      recorded_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS body_systems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      system_name TEXT NOT NULL,
      organ_name TEXT NOT NULL,
      main_function TEXT NOT NULL,
      description TEXT NOT NULL,
      lifestyle_connections TEXT NOT NULL,
      unhealthy_effects TEXT NOT NULL,
      healthy_suggestions TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ai_analysis (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      input_snapshot TEXT,
      analysis_result TEXT NOT NULL,
      source TEXT DEFAULT 'rule-based',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chat_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      response TEXT NOT NULL,
      source TEXT DEFAULT 'rule-based',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_lifestyle_user_date ON lifestyle_records(user_id, recorded_at DESC);
    CREATE INDEX IF NOT EXISTS idx_ai_analysis_user ON ai_analysis(user_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_chat_history_user ON chat_history(user_id, created_at DESC);
  `);
}

module.exports = {
  getDb,
  initSchema,
};
