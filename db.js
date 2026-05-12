const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./farm-system.db");

db.serialize(() => {

  // SENSOR DATA TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS sensor_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      soil REAL,
      temperature REAL,
      humidity REAL,
      irrigation TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // USERS TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT
    )
  `);

  // FARM INPUTS TABLE
  db.run(`
    CREATE TABLE IF NOT EXISTS farm_inputs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      username TEXT,
      crop TEXT,
      hectares REAL,
      fertilizer TEXT,
      herbicide TEXT,
      insecticide TEXT,
      fertilizer_cost REAL,
      herbicide_cost REAL,
      insecticide_cost REAL,
      estimated_yield REAL,
      total_cost REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // DEFAULT ADMIN (NO DUPLICATE ERROR)
  db.run(`
    INSERT OR IGNORE INTO users (username, password, role) 
    VALUES ('admin', 'admin123', 'admin')
  `, (err) => {
    if (err) {
      console.log("User insert error:", err.message);
    } else {
      console.log("✅ Admin ready");
    }
  });

});

module.exports = db;