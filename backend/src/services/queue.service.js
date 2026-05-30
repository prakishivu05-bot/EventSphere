import { Queue, Worker } from 'bullmq';
import dotenv from 'dotenv';
import redisClient from '../config/redis.js';

dotenv.config();

const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379'),
};

export const aiQueue = new Queue('ai-tasks', { connection });
export const emailQueue = new Queue('emails', { connection });

// Example worker initialization
export const initializeWorkers = () => {
  const aiWorker = new Worker(
    'ai-tasks',
    async (job) => {
      console.log(`Processing AI job: ${job.id}`);
      // Process AI tasks here
      return true;
    },
    { connection }
  );

  const emailWorker = new Worker(
    'emails',
    async (job) => {
      console.log(`Processing Email job: ${job.id}`);
      // Process Email sending here
      return true;
    },
    { connection }
  );

  aiWorker.on('completed', (job) => console.log(`AI Job ${job.id} completed.`));
  aiWorker.on('failed', (job, err) => console.log(`AI Job ${job.id} failed:`, err));

  emailWorker.on('completed', (job) => console.log(`Email Job ${job.id} completed.`));
  emailWorker.on('failed', (job, err) => console.log(`Email Job ${job.id} failed:`, err));
};
