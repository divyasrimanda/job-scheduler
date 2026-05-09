import express from "express";
import { createJob, getAllJobs, getJobById, cancelJob, rescheduleJob } from "../controllers/jobController.js";

const router = express.Router();

router.post("/jobs", createJob);
router.get("/jobs", getAllJobs);
router.get("/jobs/:id", getJobById);
router.delete("/jobs/:id", cancelJob);
router.put("/jobs/:id/reschedule", rescheduleJob);
export default router;