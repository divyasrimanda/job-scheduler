## Distributed Job Scheduler System

A scalable backend job scheduling system built using Node.js, Express, MongoDB, BullMQ, Redis, and Docker.

This project allows users to create, manage, schedule, retry, monitor, cancel, and reschedule jobs through RESTful APIs.

## Features

## One-Time Jobs

Users can schedule jobs to execute immediately or at a future time.

## Recurring Jobs

Supports recurring jobs using CRON expressions.

Examples:

Every minute
Daily
Weekly
Monthly

## Job Queue System

Uses BullMQ + Redis for reliable background job processing.

## Retry Mechanism

Automatically retries failed jobs using exponential backoff strategy.

## Job Management APIs

Supports:
Create jobs
View all jobs
View job by ID
Cancel jobs
Reschedule jobs

## Logging & Monitoring

Tracks:
Job status
Attempts
Failures
Execution results

## Dockerized Application

Entire project runs using Docker Compose.

## Tech Stack

| Technology     | Purpose               |
| -------------- | --------------------- |
| Node.js        | Backend runtime       |
| Express.js     | REST API framework    |
| MongoDB Atlas  | Database              |
| Mongoose       | ODM                   |
| Redis          | Queue broker          |
| BullMQ         | Job queue system      |
| Docker         | Containerization      |
| Docker Compose | Multi-container setup |

## Project Structure 

job-scheduler/
│
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── redis.js
│   │
│   ├── controllers/
│   │   └── jobController.js
│   │
│   ├── models/
│   │   └── Job.js
│   │
│   ├── queues/
│   │   └── jobQueue.js
│   │
│   ├── routes/
│   │   └── jobRoutes.js
│   │
│   ├── workers/
│   │   └── jobWorker.js
│   │
│   └── app.js
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── .env
└── README.md

## Environment Variables

Create a .env file in the project root.

PORT=5000
MONGO_URI=your_mongodb_connection_string
REDIS_HOST=redis
REDIS_PORT=6379

## Docker Setup

Build & Start Containers -->  docker-compose up --build

Stop Containers --> docker-compose down

## Run Without Docker
Install following dependencies : 

npm install
npm run dev

## Start Worker

Open another terminal --> npm run worker

## API Endpoints

1️⃣ Create Job

** POST /api/jobs
     - Creates a new job.
Request Body (One-Time Job)

{
  "name": "Email Job",
  "type": "one-time",
  "payload": {},
  "scheduledAt": "2026-05-10T10:00:00.000Z"
}

Request Body (Recurring Job)
{
  "name": "Recurring Report Job",
  "type": "recurring",
  "payload": {},
  "cronExpression": "*/1 * * * *"
}

2️⃣ Get All Jobs

** GET /api/jobs
    - Returns all jobs.

3️⃣ Get Job By ID
** GET /api/jobs/:id
    - Returns a single job by ID.

4️⃣ Cancel Job
** DELETE /api/jobs/:id
  - Cancels a scheduled job.

5️⃣ Reschedule Job
** PUT /api/jobs/:id/reschedule
 - Reschedules an existing job.

Request Body
{
  "scheduledAt": "2026-05-10T12:00:00.000Z"
}

## Retry Mechanism

Failed jobs are retried automatically.

** Configuration: 

attempts: 3,
backoff: {
  type: "exponential",
  delay: 2000,
}

** Retry pattern:

1st retry → 2 seconds
2nd retry → 4 seconds
3rd retry → 8 seconds


## Recurring Jobs

Recurring jobs are implemented using CRON expressions.

Example:

*/1 * * * *

Runs every minute.

## Job Status Lifecycle

A job can have the following statuses:

| Status    | Description            |
| --------- | ---------------------- |
| pending   | Waiting for execution  |
| running   | Currently executing    |
| completed | Successfully completed |
| failed    | Failed after retries   |
| cancelled | Cancelled by user      |

## System Workflow

Client Request
      ↓
Express API
      ↓
MongoDB (Store Job)
      ↓
BullMQ Queue
      ↓
Redis
      ↓
Worker Processes Job
      ↓
Update Job Status

## Design Decisions

** Why BullMQ?

BullMQ provides:
Reliable queue processing
Delayed jobs
Retry support
Recurring jobs
Scalability

** Why Redis?

Redis acts as:
Fast in-memory broker
Queue backend for BullMQ

** Why MongoDB?

MongoDB provides:
Flexible schema
Easy JSON document storage
Good scalability

## Scalability Considerations

This system is designed keeping scalability in mind.

Features supporting scalability:

Queue-based architecture
Separate worker process
Asynchronous job execution
Redis-backed distributed processing
Dockerized deployment

Workers can be horizontally scaled by running multiple worker containers.

## Sample Testing Flow
1️⃣ Create Job

Send POST request to create job.

2️⃣ Worker Picks Job

Worker automatically processes queued job.

3️⃣ Monitor Job

Use GET APIs to check job status.

4️⃣ Cancel / Reschedule

Use management APIs.
