import type { Config } from 'drizzle-kit';
import path from 'path';

const dataDir = process.env.DATA_DIR || '.';

export default {
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: path.join(dataDir, 'pulso.db'),
  },
} satisfies Config;
