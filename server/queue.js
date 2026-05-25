const { Queue, Worker } = require('bullmq');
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
 * @param {Object} jobData - The data for the job (e.g., image, material, tenantId)
 */
const addGenerationJob = async (jobData) => {
  return await aiQueue.add('generate-image', jobData, {
    removeOnComplete: true,
    removeOnFail: 100, // Keep last 100 failed jobs for debugging
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
  });
};

/**
 * Initializes the worker to process AI generation jobs.
 * This simulates the backend worker processing requests and sending progress via WebSocket.
 * @param {Function} updateProgressCallback - Function to call with progress updates (jobId, progress, data)
 */
const initializeWorker = (updateProgressCallback) => {
  const worker = new Worker('ai-generation', async (job) => {
    console.log(`Processing job ${job.id} for tenant ${job.data.tenantId}`);

    // Simulate long-running AI task with progressive updates
    const totalSteps = 5;
    for (let step = 1; step <= totalSteps; step++) {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 800));

      const progress = (step / totalSteps) * 100;
      await job.updateProgress(progress);

      // Call the callback to emit progress via WebSockets
      if (updateProgressCallback) {
        updateProgressCallback(job.id, job.data.tenantId, progress, `chunk_data_${step}`);
      }
    }

    console.log(`Completed job ${job.id}`);
    return { status: 'success', finalImageUrl: `https://mock-storage.com/${job.data.tenantId}/render.jpg` };
  }, {
    connection,
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '5') // Process up to 5 jobs concurrently
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed with error ${err.message}`);
  });

  return worker;
};

module.exports = {
  aiQueue,
  addGenerationJob,
  initializeWorker,
  connection
};
