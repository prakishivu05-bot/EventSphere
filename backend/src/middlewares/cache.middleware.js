import redisClient from '../config/redis.js';

export const cacheMiddleware = (duration = 3600) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const key = `cache:${req.originalUrl || req.url}`;

    try {
      if (!redisClient.isReady) {
        return next();
      }

      const cachedData = await redisClient.get(key);
      
      if (cachedData) {
        return res.json(JSON.parse(cachedData));
      }

      // Intercept res.json to cache the response before sending it
      const originalJson = res.json;
      res.json = function (data) {
        if (redisClient.isReady) {
          redisClient.setEx(key, duration, JSON.stringify(data)).catch(err => {
            console.error('Redis Cache Set Error:', err);
          });
        }
        return originalJson.call(this, data);
      };

      next();
    } catch (error) {
      console.error('Cache Middleware Error:', error);
      next();
    }
  };
};
