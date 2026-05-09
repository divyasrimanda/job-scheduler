import { Redis } from "ioredis";

const connection = new Redis({
  host: "127.0.0.1", // ⚠️ hardcode for now (avoid env issues)
  port: 6379,        // ⚠️ ensure it's a number
  maxRetriesPerRequest: null,
});

export default connection;