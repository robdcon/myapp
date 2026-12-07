import 'dotenv/config';
import { pool } from '@/src/shared/lib/db';
import fs from 'fs';
import path from 'path';

async function runMigration() {
  const sqlFile = path.join(__dirname, '004_board_categories.sql');
  const sql = fs.readFileSync(sqlFile, 'utf-8');

  try {
    console.log('Running board categories migration...');
    await pool.query(sql);
    console.log('Board categories migration completed successfully.');
  } catch (error) {
    console.error('Board categories migration failed:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runMigration().catch((error) => {
  console.error('Fatal migration error:', error);
  process.exit(1);
});
