import { createClient, type RedisClientType } from "redis";

interface MemoryEntry {
  value: string;
  expiresAt?: number;
}

const globalForRedis = globalThis as unknown as {
  memoryStore?: Map<string, MemoryEntry>;
  redisClient?: RedisClientType;
  redisConnecting?: Promise<RedisClientType>;
};

const memoryStore =
  globalForRedis.memoryStore ?? (globalForRedis.memoryStore = new Map());

async function getRedisClient(): Promise<RedisClientType | null> {
  if (!process.env.REDIS_URL) {
    return null;
  }

  if (globalForRedis.redisClient?.isOpen) {
    return globalForRedis.redisClient;
  }

  if (!globalForRedis.redisConnecting) {
    const client = createClient({ url: process.env.REDIS_URL });
    client.on("error", (err) => {
      console.error("Redis client error:", err);
    });
    globalForRedis.redisConnecting = client
      .connect()
      .then(() => {
        globalForRedis.redisClient = client;
        return client;
      })
      .catch((err) => {
        globalForRedis.redisConnecting = undefined;
        throw err;
      });
  }

  return globalForRedis.redisConnecting;
}

export const redis = {
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const client = await getRedisClient();
    if (client) {
      await client.set(key, value, ttlSeconds ? { EX: ttlSeconds } : undefined);
      return;
    }
 
    memoryStore.set(key, {
      value,
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
    });
  },

  async get(key: string): Promise<string | null> {
    const client = await getRedisClient();
    if (client) {
      return client.get(key);
    }

    const entry = memoryStore.get(key);
    if (!entry) return null;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      memoryStore.delete(key);
      return null;
    }

    return entry.value;
  },

  async del(key: string): Promise<void> {
    const client = await getRedisClient();
    if (client) {
      await client.del(key);
      return;
    }

    memoryStore.delete(key);
  },
};
