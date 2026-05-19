// One-time migration: server/data.json -> Neon Postgres.
//
// Usage:
//   1. Create a .env.local file in fitness-tracker/ with:
//        DATABASE_URL=postgres://...   (the Neon connection string)
//   2. Run: node scripts/migrate-to-neon.js
//
// Idempotent: re-running pushes the latest data.json into Postgres.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import { ensureSchema, sql } from '../lib/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env.local first (Vercel-style), then .env as fallback.
loadEnv({ path: path.join(__dirname, '..', '.env.local') });
loadEnv({ path: path.join(__dirname, '..', '.env') });

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to fitness-tracker/.env.local');
  process.exit(1);
}

const DATA_FILE = path.join(__dirname, '..', 'server', 'data.json');

async function main() {
  await ensureSchema();
  console.log('Schema ready.');

  if (!fs.existsSync(DATA_FILE)) {
    console.log('No data.json found at', DATA_FILE);
    console.log('Seeding default user...');
    await sql`INSERT INTO users (id, name, avatar) VALUES ('default', 'Atharv', '') ON CONFLICT DO NOTHING`;
    await sql`
      INSERT INTO user_data (user_id, data)
      VALUES ('default', '{"daily":{},"foodLog":{},"customWeights":{},"weightLog":[],"customFoods":{},"settings":{},"combos":[]}'::jsonb)
      ON CONFLICT DO NOTHING
    `;
    console.log('Done.');
    return;
  }

  const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  const users = raw.users || [];
  const userData = raw.userData || {};

  if (users.length === 0) {
    console.log('data.json has no users; seeding default.');
    await sql`INSERT INTO users (id, name, avatar) VALUES ('default', 'Atharv', '') ON CONFLICT DO NOTHING`;
    await sql`
      INSERT INTO user_data (user_id, data)
      VALUES ('default', '{"daily":{},"foodLog":{},"customWeights":{},"weightLog":[],"customFoods":{},"settings":{},"combos":[]}'::jsonb)
      ON CONFLICT DO NOTHING
    `;
    return;
  }

  console.log(`Migrating ${users.length} user(s)...`);
  for (const user of users) {
    const ud = userData[user.id] || {};
    const blob = {
      daily: ud.daily || {},
      foodLog: ud.foodLog || {},
      customWeights: ud.customWeights || {},
      weightLog: ud.weightLog || [],
      customFoods: ud.customFoods || {},
      settings: ud.settings || {},
      combos: ud.combos || [],
    };

    const created = user.createdAt ? new Date(user.createdAt) : new Date();
    await sql`
      INSERT INTO users (id, name, avatar, created_at)
      VALUES (${user.id}, ${user.name}, ${user.avatar || ''}, ${created.toISOString()})
      ON CONFLICT (id) DO UPDATE
        SET name = EXCLUDED.name, avatar = EXCLUDED.avatar
    `;
    await sql`
      INSERT INTO user_data (user_id, data, updated_at)
      VALUES (${user.id}, ${JSON.stringify(blob)}::jsonb, NOW())
      ON CONFLICT (user_id) DO UPDATE
        SET data = EXCLUDED.data, updated_at = NOW()
    `;
    console.log(`  -> ${user.name} (${user.id})`);
  }

  console.log(`\nMigrated ${users.length} user(s) successfully.`);
}

main().then(() => process.exit(0)).catch(e => {
  console.error('Migration failed:', e);
  process.exit(1);
});
