import { openDatabase, resetDatabase, dbPath } from './database.ts';
const db = openDatabase();
try { resetDatabase(db); console.log(`Demo data reset: ${dbPath}`); } finally { db.close(); }
