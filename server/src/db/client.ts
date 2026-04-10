import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.resolve(process.cwd(), 'tasks.db');

// Singleton — one connection shared across the process
const db = new Database(DB_PATH);

// WAL mode: concurrent reads don't block writes
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export default db;
