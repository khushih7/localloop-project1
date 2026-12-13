import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let memoryServer = null;

/**
 * Connect to MongoDB.
 * - If MONGODB_URI is set (local mongod or Atlas) that database is used.
 * - Otherwise an embedded MongoDB is started with an on-disk data directory so
 *   the demo keeps its data between restarts, with zero external setup.
 */
export async function connectDB() {
  const uri = (process.env.MONGODB_URI || '').trim();

  if (uri) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('[db] connected to MONGODB_URI');
    return mongoose.connection;
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dataDir = path.resolve(__dirname, '../../.data/mongodb');
  fs.mkdirSync(dataDir, { recursive: true });

  const instance = { dbPath: dataDir, storageEngine: 'wiredTiger' };

  try {
    memoryServer = await MongoMemoryServer.create({ instance });
  } catch (error) {
    // Killing the dev server can leave mongod without a clean shutdown, so its
    // lock file survives and the next start fails with DBPathInUse. WiredTiger
    // recovers from the journal, so the stale lock is safe to drop and retry.
    // If a live mongod still holds the file the unlink fails and the original
    // error is reported unchanged.
    const lockFile = path.join(dataDir, 'mongod.lock');
    if (!/DBPathInUse|lock file/i.test(String(error?.message))) throw error;

    try {
      fs.unlinkSync(lockFile);
    } catch {
      throw error;
    }

    console.warn('[db] cleared a stale mongod.lock left by an unclean shutdown, retrying');
    memoryServer = await MongoMemoryServer.create({ instance });
  }

  await mongoose.connect(memoryServer.getUri('localloop'));
  console.log('[db] embedded MongoDB ready (data in server/.data/mongodb)');
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
