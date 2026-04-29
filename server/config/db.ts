import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

let pool: any = null;

export const getPool = (): any => {
  if (pool) return pool;

  try {
    const dbPath = path.join(process.cwd(), 'database.sqlite');
    const isNewDb = !fs.existsSync(dbPath);
    
    // Create connection
    const db = new Database(dbPath);

    if (isNewDb) {
      console.log("Initializing SQLite database with schema...");
      const schemaPath = path.join(process.cwd(), 'server', 'database', 'schema.sqlite.sql');
      const seedPath = path.join(process.cwd(), 'server', 'database', 'seed.sql');
      
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      db.exec(schemaSql);
      
      try {
         const seedSql = fs.readFileSync(seedPath, 'utf8');
         db.exec(seedSql);
         console.log("Database seeded successfully.");
      } catch (err) {
         console.log("Could not run seed file or it had an error:", err);
      }
    }

    // Create wrapper to replicate `pool.query` promise API
    pool = {
      query: async (sqlString: string, values?: any[]) => {
        let sqliteSql = sqlString;
        
        // Handle specific MySQL dates first
        sqliteSql = sqliteSql.replace(/\(NOW\(\) - INTERVAL (\d+) MINUTE\)/gi, "datetime('now', '-$1 minute')");
        // Then handle generic NOW()
        sqliteSql = sqliteSql.replace(/NOW\(\)/gi, "DATETIME('now')");

        const stmt = db.prepare(sqliteSql);

        // If it starts with SELECT, assume it returns data. Also pragma might return data but we don't have pragmas.
        if (sqliteSql.trim().toUpperCase().startsWith('SELECT')) {
           const rows = stmt.all(values || []);
           return [rows, []];
        } else {
           const result = stmt.run(values || []);
           return [{
             insertId: result.lastInsertRowid,
             affectedRows: result.changes
           }, []];
        }
      }
    };
    return pool;
  } catch (error) {
    console.error("❌ Failed to initialize SQLite Pool:", error);
    return null;
  }
};

export const checkDbConnection = async (): Promise<boolean> => {
    const db = getPool();
    if (!db) return false;
    
    try {
        await db.query('SELECT 1');
        return true;
    } catch (e) {
        console.error("SQLite Connection Error:", e);
        return false;
    }
}

export const dbPool = getPool();
