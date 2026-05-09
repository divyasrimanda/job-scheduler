import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["one-time", "recurring"],
      required: true,
    },

    payload: {
      type: Object, // data required to execute job
      default: {},
    },

    status: {
      type: String,
      enum: ["pending", "running", "completed", "failed", "cancelled"],
      default: "pending",
    },

    scheduledAt: {
      type: Date, // for one-time jobs
    },

    cronExpression: {
      type: String, // for recurring jobs (e.g. */5 * * * *)
    },

    attempts: {
      type: Number,
      default: 0,
    },

    maxRetries: {
      type: Number,
      default: 3,
    },

    lastError: {
      type: String,
    },

    result: {
      type: Object,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Job", jobSchema);