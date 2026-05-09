import Job from "../models/Job.js";
import { jobQueue } from "../queues/jobQueue.js";

// ✅ Create Job
export const createJob = async (req, res) => {
  try {
    const { name, type, payload, scheduledAt, cronExpression } = req.body;

    // Validate job type
    if (!["one-time", "recurring"].includes(type)) {
      return res.status(400).json({ error: "Invalid job type" });
    }

    // 1. Save in DB
    const job = await Job.create({
      name,
      type,
      payload,
      scheduledAt,
      cronExpression,
    });

    // 2. ONE-TIME JOB
    if (type === "one-time") {
      console.log("Adding one-time job to queue...");

      const delay = Math.max(0, new Date(scheduledAt) - Date.now());

      const queuedJob = await jobQueue.add(
        "one-time-job",
        { jobId: job._id },
        {
          delay,
          attempts: 3,
          backoff: {
            type: "exponential",
            delay: 2000,
          },
        }
      );

      console.log("Queued Job ID:", queuedJob.id);

      job.queueJobId = queuedJob.id;
      await job.save();
    }

    // 3. RECURRING JOB
    if (type === "recurring") {
      console.log("Adding recurring job to queue...");

      const queuedJob = await jobQueue.add(
        "recurring-job",
        { jobId: job._id },
        {
          repeat: {
            cron: cronExpression,
          },
        }
      );

      console.log("Queued Recurring Job ID:", queuedJob.id);

      job.queueJobId = queuedJob.id;
      await job.save();
    }

    return res.status(201).json(job);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// ✅ Get all jobs
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get job by ID
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Cancel job
export const cancelJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const bullJob = await jobQueue.getJob(job.queueJobId);

    if (bullJob) {
      await bullJob.remove();
    }

    job.status = "cancelled";
    await job.save();

    res.json({ message: "Job cancelled successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Reschedule job
export const rescheduleJob = async (req, res) => {
  try {
    const { scheduledAt } = req.body;

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Remove old job from queue
    const oldJob = await jobQueue.getJob(job.queueJobId);
    if (oldJob) {
      await oldJob.remove();
    }

    // Add new job
    const delay = Math.max(0, new Date(scheduledAt) - Date.now());

    const newJob = await jobQueue.add(
      "one-time-job",
      { jobId: job._id },
      {
        delay,
      }
    );

    job.scheduledAt = scheduledAt;
    job.queueJobId = newJob.id;
    job.status = "pending";

    await job.save();

    res.json({ message: "Job rescheduled successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};