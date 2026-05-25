const { Worker } = require('bullmq');
const { createClient } = require('@supabase/supabase-js');
const { connection } = require('./queue');

// Initialize Supabase client using Service Role Key to bypass RLS for writing results
// The data inserted will still have the correct tenant_id to respect RLS on reads
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('WARNING: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be defined for aiWorker.');
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

/**
 * Simulates calling a Serverless GPU API (like Fal.ai or RunPod).
 * @param {Object} payload - The job payload
 * @param {Function} onProgress - Callback to emit progress chunks
 * @returns {Promise<string>} - The final generated image URL
 */
const mockServerlessGpuCall = async (payload, onProgress) => {
  const { text_prompt, original_image_url, mask_data } = payload;
  console.log(`[GPU Mock] Starting generation for prompt: "${text_prompt}"`);

  // Simulate network latency and processing time
  const totalChunks = 6;
  for (let i = 1; i <= totalChunks; i++) {
    await new Promise(resolve => setTimeout(resolve, 600));

    // Simulate a random failure (1 in 10 chance) to test the retry mechanism
    if (Math.random() < 0.1) {
      throw new Error('GPU API Timeout / Connection Reset');
    }

    const progress = Math.round((i / totalChunks) * 100);
    // Emit a mock base64 chunk
    onProgress(progress, `data:image/jpeg;base64,mock_chunk_data_${i}`);
  }

  return `https://mock-storage.com/${payload.tenant_id}/final_render_${Date.now()}.jpg`;
};

/**
 * Initializes the AI Worker.
 * @param {Object} io - The Socket.io server instance to emit events directly to clients
 */
const initializeAiWorker = (io) => {
  const worker = new Worker('ai-generation', async (job) => {
    const { userId, tenant_id, original_image_url, mask_data, text_prompt } = job.data;
    console.log(`[AI Worker] Processing job ${job.id} for user ${userId} in tenant ${tenant_id}`);

    // The user's specific room
    const userRoom = `user_${userId}`;

    try {
      // 1. Call the mock Serverless GPU and stream progress
      const finalImageUrl = await mockServerlessGpuCall(job.data, (progress, chunkData) => {
        // Update BullMQ job progress
        job.updateProgress(progress);

        // Emit progress directly to the user's socket room
        io.to(userRoom).emit('generation_progress', {
          jobId: job.id,
          progress,
          chunk: chunkData
        });
      });

      // 2. Save the result to Supabase
      let savedProject = null;
      if (supabase) {
        console.log(`[AI Worker] Saving final result to Supabase for tenant ${tenant_id}`);
        const { data, error } = await supabase
          .from('projects')
          .insert([
            {
              tenant_id,
              name: text_prompt,
              image_url: finalImageUrl
            }
          ])
          .select()
          .single();

        if (error) {
          console.error('[AI Worker] Failed to save to Supabase:', error);
          throw new Error('Database save failed');
        }
        savedProject = data;
      }

      // 3. Emit success event to the client
      io.to(userRoom).emit('generation_complete', {
        jobId: job.id,
        finalImageUrl,
        project: savedProject
      });

      console.log(`[AI Worker] Completed job ${job.id}`);
      return { status: 'success', finalImageUrl };

    } catch (error) {
      console.error(`[AI Worker] Job ${job.id} failed:`, error.message);

      // If we've exhausted all retries, inform the client
      if (job.attemptsMade >= job.opts.attempts - 1) {
        io.to(userRoom).emit('generation_error', {
          jobId: job.id,
          error: error.message || 'GPU Generation Failed after retries'
        });
      }

      // Rethrow to trigger BullMQ retry mechanism
      throw error;
    }
  }, {
    connection,
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '5')
  });

  worker.on('failed', (job, err) => {
    console.error(`[BullMQ] Job ${job.id} failed (attempt ${job.attemptsMade}/${job.opts.attempts}): ${err.message}`);
  });

  worker.on('error', err => {
    console.error('[BullMQ] Worker encountered an error:', err);
  });

  return worker;
};

module.exports = {
  initializeAiWorker
};
