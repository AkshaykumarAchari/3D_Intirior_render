const { Queue } = require('bullmq');
const Redis = require('ioredis');

// Configure Redis connection
const redisOptions = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
};

const connection = new Redis(redisOptions);

// Initialize the queue for AI generation tasks
const aiQueue = new Queue('ai-generation', { connection });

/**
 * Adds an AI generation job to the queue.
 * @param {Object} jobData - The data for the job (e.g., text_prompt, original_image_url, mask_data, tenant_id)
 */
const addGenerationJob = async (jobData) => {
  return await aiQueue.add('generate-image', jobData, {
    removeOnComplete: true,
    removeOnFail: 100, // Keep last 100 failed jobs for debugging
    attempts: 3, // Retry up to 3 times on failure
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  });
};

module.exports = {
  aiQueue,
  addGenerationJob,
  connection
};
