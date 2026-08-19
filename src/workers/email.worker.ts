import { Worker } from "bullmq";
import { sendEmail } from "../services/email.service.js";
import { redisConnection } from "../queues/connection.js";

export const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    console.log("Job is under processing", job.name);

    await sendEmail(job.data);
    console.log("Email Sent Successfully");
  },
  {
    connection: redisConnection,
  },
);
