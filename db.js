import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Open the database connection
export const initDb = async () => {
    const db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    // Create the api_keys table if it doesn't exist
    await db.exec(`
        CREATE TABLE IF NOT EXISTS api_keys (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            provider TEXT UNIQUE,
            key_value TEXT
        )
    `);

    // Only populate `.env` keys if the table is currently empty
    // This allows the user to update the database later without `.env` overwriting it
    const row = await db.get(`SELECT COUNT(*) as count FROM api_keys`);
    if (row.count === 0 && process.env.GEMINI_API_KEY) {
        await db.run(
            `INSERT INTO api_keys (provider, key_value) VALUES (?, ?)`,
            ['gemini', process.env.GEMINI_API_KEY]
        );
        console.log("Database initialized and populated with GEMINI_API_KEY from .env");
    }

    return db;
};

// Retrieve a key by provider
export const getApiKey = async (provider) => {
    const db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    const row = await db.get(`SELECT key_value FROM api_keys WHERE provider = ?`, [provider]);
    return row ? row.key_value : null;
};
