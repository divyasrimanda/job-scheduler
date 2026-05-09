
import dotenv from "dotenv";
dotenv.config();

import { Worker } from "bullmq";
import connection from "../config/redis.js";
import Job from "../models/Job.js";
import { connectDB } from "../config/db.js";

await connectDB(); 

const worker= new Worker(
  "jobQueue",
  async (job) => {
    const { jobId } = job.data;
console.log("Worker received job:", job.data);
    // 1. Fetch job from DB
    const dbJob = await Job.findById(jobId);

    if (!dbJob) return;

    try {
      console.log("Running job:", dbJob.name);

      // 2. Update status → running
      dbJob.status = "running";
      await dbJob.save();

      // 🔥 Simulate actual work
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // 3. Mark completed
      dbJob.status = "completed";
      dbJob.result = { message: "Job executed successfully" };

      await dbJob.save();

      console.log("Job completed:", dbJob.name);
    } catch (error) {
      // 4. Handle failure
      
      dbJob.attempts += 1;
      dbJob.lastError = error.message;


      // 🔥 Retry logic
      if (dbJob.attempts < dbJob.maxRetries) {
        dbJob.status = "pending"; // will retry
      } else {
        dbJob.status = "failed"; // final failure
      }

      await dbJob.save();

      console.log("Job failed:", error.message);

      throw error; // important for retries
    }
  },
  { connection }
);

worker.on("active", (job) => {
  console.log("EVENT: Job started", job.id);
});

worker.on("completed", (job) => {
  console.log("EVENT: Job completed", job.id);
});

worker.on("failed", (job, err) => {
  console.log("EVENT: Job failed", err.message);
});

export default worker;