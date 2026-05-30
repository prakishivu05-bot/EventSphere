import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST || '127.0.0.1'}:${process.env.REDIS_PORT || 6379}`
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

let isRedisConnected = false;

export const connectRedis = async () => {
  if (!isRedisConnected) {
    try {
      await redisClient.connect();
      isRedisConnected = true;
      console.log('✅ Connected to Redis cache');
    } catch (error) {
      console.error('❌ Failed to connect to Redis:', error.message);
    }
  }
};

export default redisClient;
