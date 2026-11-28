const Database = require('better-sqlite3');

// Use a test database when testing, otherwise use the real database
const dbPath = process.env.DATABASE_PATH || './database/employees.db';

const db = new Database(dbPath);

// Create employees table if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        department TEXT NOT NULL,
        salary REAL NOT NULL
    )
`);

console.log('Database connected successfully!');

module.exports = db;