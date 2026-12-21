import mongoose from 'mongoose';

const globalForMongoose = globalThis;

if (!globalForMongoose._mongooseCache) {
  globalForMongoose._mongooseCache = {
    conn: null,
    promise: null,
    supportsTransactions: null,
  };
}

const cache = globalForMongoose._mongooseCache;

/**
 * Connect to MongoDB using a cached connection across hot reloads.
 * Never hardcodes credentials; requires process.env.MONGODB_URI.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then(async (mongooseInstance) => {
        try {
          const hello = await mongooseInstance.connection.db.admin().command({ hello: 1 });
          cache.supportsTransactions = Boolean(hello.setName || hello.msg === 'isdbgrid');
        } catch {
          cache.supportsTransactions = false;
        }
        return mongooseInstance;
      })
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

/**
 * Returns whether the connected MongoDB deployment supports multi-document transactions
 * (replica set or sharded cluster). Standalone servers return false.
 */
export function supportsMongoTransactions() {
  return Boolean(cache.supportsTransactions);
}
