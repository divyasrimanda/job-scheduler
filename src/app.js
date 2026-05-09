import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import Job from "./models/Job.js";
import jobRoutes from "./routes/jobRoutes.js";

dotenv.config({ path: './src/.env' });

console.log("Loaded MONGO_URI:", process.env.MONGO_URI);

const app = express();

app.use(express.json());
app.use("/api", jobRoutes);

// connect database
connectDB();

app.get("/", (req, res) => {
  res.send("Job Scheduler is running!!!");
});

// testing job
app.get("/test-job", async (req, res) => {
  const job = await Job.create({
    name: "Test Job",
    type: "one-time",
    scheduledAt: new Date(),
  });

  res.json(job);
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});