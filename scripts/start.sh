#!/bin/sh
set -e

echo "=== PULSO Deploy Start ==="
echo "DATA_DIR: $DATA_DIR"
echo "NODE_ENV: $NODE_ENV"

# Push schema to DB (creates tables if missing)
echo "Pushing DB schema..."
npx drizzle-kit push --force

# Check if DB has data, seed if empty
LICS_COUNT=$(node -e "
const Database = require('better-sqlite3');
const path = require('path');
const dataDir = process.env.DATA_DIR || process.cwd();
const db = new Database(path.join(dataDir, 'pulso.db'));
try {
  const row = db.prepare('SELECT count(*) as c FROM licitaciones').get();
  console.log(row.c);
} catch(e) {
  console.log('0');
}
db.close();
")

echo "Licitaciones count: $LICS_COUNT"

if [ "$LICS_COUNT" = "0" ]; then
  echo "DB empty, seeding demo data..."
  npx tsx src/lib/db/seed.ts
  echo "Seeded!"
else
  echo "DB has $LICS_COUNT licitaciones, skipping seed."
fi

echo "Starting Next.js on port ${PORT:-3000}..."
exec node server.js
