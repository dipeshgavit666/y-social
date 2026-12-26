import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import { Types } from "mongoose";
import { distributePost } from "./feed.service";

const QUEUE_NAME = "ysocial-feed-distribution";

type FeedDistributionJob = {
  postId: string;
  ownerId: string;
  createdAt: string;
};

let queue: Queue<FeedDistributionJob> | null = null;
let worker: Worker<FeedDistributionJob> | null = null;
let producerConnection: IORedis | null = null;
let workerConnection: IORedis | null = null;

export async function initializeFeedDistributionQueue() {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return false;

  try {
    producerConnection = new IORedis(redisUrl, { maxRetriesPerRequest: 1, connectTimeout: 3000, lazyConnect: true });
    await producerConnection.connect();
    workerConnection = producerConnection.duplicate({ maxRetriesPerRequest: null, lazyConnect: true });
    await workerConnection.connect();
    queue = new Queue<FeedDistributionJob>(QUEUE_NAME, { connection: producerConnection });
    worker = new Worker<FeedDistributionJob>(
      QUEUE_NAME,
      async (job) => {
        await distributePost(
          new Types.ObjectId(job.data.postId),
          new Types.ObjectId(job.data.ownerId),
          new Date(job.data.createdAt),
        );
      },
      { connection: workerConnection, concurrency: 4 },
    );
    worker.on("failed", (job, error) => {
      console.error(`Feed distribution job ${job?.id ?? "unknown"} failed:`, error);
    });
    await Promise.all([queue.waitUntilReady(), worker.waitUntilReady()]);
    console.log("Redis feed distribution queue is ready");
    return true;
  } catch (error) {
    console.error("Could not start feed distribution queue:", error);
    await closeFeedDistributionQueue();
    return false;
  }
}

export async function enqueueFeedDistribution(data: FeedDistributionJob) {
  if (!queue) return false;
  try {
    await queue.add("post-created", data, {
      jobId: `post-${data.postId}`,
      attempts: 5,
      backoff: { type: "exponential", delay: 1000 },
      removeOnComplete: { age: 24 * 60 * 60, count: 5000 },
      removeOnFail: { age: 7 * 24 * 60 * 60, count: 10000 },
    });
    return true;
  } catch (error) {
    console.error("Could not enqueue feed distribution:", error);
    return false;
  }
}

export async function closeFeedDistributionQueue() {
  await Promise.allSettled([worker?.close(), queue?.close()]);
  worker = null;
  queue = null;
  await Promise.allSettled([producerConnection?.quit(), workerConnection?.quit()]);
  producerConnection = null;
  workerConnection = null;
}
