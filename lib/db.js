// Neon serverless Postgres client + schema bootstrap.
// One connection per invocation; @neondatabase/serverless uses HTTP under the
// hood so no pool management is needed in serverless functions.

import { neon } from '@neondatabase/serverless';

// Lazy-init so dotenv (loaded by callers like the migration script) has a
// chance to populate process.env.DATABASE_URL before we connect.
let _client = null;
function getClient() {
  if (_client) return _client;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set. Add it to .env.local (local) or Vercel env vars (production).');
  }
  _client = neon(connectionString);
  return _client;
}

// Tagged-template proxy: forwards `sql\`...\`` calls to the lazy client.
export const sql = (strings, ...values) => getClient()(strings, ...values);

export const DEFAULT_USER_DATA = {
  daily: {},
  foodLog: {},
  customWeights: {},
  weightLog: [],
  customFoods: {},
  settings: {},
  combos: [],
};

export const DEFAULT_SETTINGS = {
  mealSuggest: true,
  deficitAlert: true,
  cheatTracker: true,
  proteinReminder: true,
};

let schemaReady = false;
let seedingInFlight = null;

// Idempotent: creates tables on first call. Cheap on subsequent calls
// because we cache the result for the lifetime of the warm function.
export async function ensureSchema() {
  if (schemaReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      avatar TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS user_data (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  schemaReady = true;
}

export async function getAllUsers() {
  await ensureSchema();
  const rows = await sql`SELECT id, name, avatar, created_at AS "createdAt" FROM users ORDER BY created_at ASC`;
  return rows.map(r => ({ ...r, createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt }));
}

export async function ensureSeedUser() {
  await ensureSchema();
  const existing = await getAllUsers();
  if (existing.length > 0) return existing;
  if (!seedingInFlight) {
    seedingInFlight = (async () => {
      const seed = { id: 'default', name: 'Atharv', avatar: '' };
      try {
        await sql`INSERT INTO users (id, name, avatar) VALUES (${seed.id}, ${seed.name}, ${seed.avatar}) ON CONFLICT DO NOTHING`;
        await sql`INSERT INTO user_data (user_id, data) VALUES (${seed.id}, ${JSON.stringify(DEFAULT_USER_DATA)}::jsonb) ON CONFLICT DO NOTHING`;
      } finally {
        seedingInFlight = null;
      }
    })();
  }
  await seedingInFlight;
  return await getAllUsers();
}

export async function userExists(userId) {
  await ensureSchema();
  const rows = await sql`SELECT 1 FROM users WHERE id = ${userId} LIMIT 1`;
  return rows.length > 0;
}

export async function createUser(name, avatar = '') {
  await ensureSchema();
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now();
  await sql`INSERT INTO users (id, name, avatar) VALUES (${id}, ${name}, ${avatar})`;
  await sql`INSERT INTO user_data (user_id, data) VALUES (${id}, ${JSON.stringify(DEFAULT_USER_DATA)}::jsonb)`;
  const rows = await sql`SELECT id, name, avatar, created_at AS "createdAt" FROM users WHERE id = ${id}`;
  const u = rows[0];
  return { ...u, createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt };
}

export async function deleteUser(userId) {
  await ensureSchema();
  // ON DELETE CASCADE wipes user_data automatically.
  await sql`DELETE FROM users WHERE id = ${userId}`;
}

// Returns the merged user_data blob, applying DEFAULT_USER_DATA on top of
// whatever's stored so missing fields don't break the API.
export async function getUserData(userId) {
  await ensureSchema();
  const rows = await sql`SELECT data FROM user_data WHERE user_id = ${userId}`;
  if (rows.length === 0) {
    await sql`INSERT INTO user_data (user_id, data) VALUES (${userId}, ${JSON.stringify(DEFAULT_USER_DATA)}::jsonb) ON CONFLICT DO NOTHING`;
    return { ...DEFAULT_USER_DATA };
  }
  const stored = rows[0].data || {};
  return { ...DEFAULT_USER_DATA, ...stored };
}

export async function saveUserData(userId, data) {
  await ensureSchema();
  await sql`
    INSERT INTO user_data (user_id, data, updated_at)
    VALUES (${userId}, ${JSON.stringify(data)}::jsonb, NOW())
    ON CONFLICT (user_id) DO UPDATE
      SET data = EXCLUDED.data, updated_at = NOW()
  `;
}

// Convenience: read, mutate via callback, write. Single round-trip + write.
export async function withUserData(userId, mutator) {
  const data = await getUserData(userId);
  const result = await mutator(data);
  await saveUserData(userId, data);
  return result;
}
