
const Database = require('better-sqlite3');

// Create or connect to the database file
const db = new Database('./database/employees.db');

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
