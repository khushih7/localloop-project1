import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { Business } from './models/Business.js';
import { seedDatabase } from './seed/seed.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();

  const shouldSeed = String(process.env.SEED_ON_START || 'true') !== 'false';
  if (shouldSeed && (await Business.countDocuments()) === 0) {
    await seedDatabase();
  }

  const server = app.listen(PORT, () => {
    console.log(`[api] LocalLoop API listening on http://localhost:${PORT}`);
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('[api] failed to start:', error);
  process.exit(1);
});
