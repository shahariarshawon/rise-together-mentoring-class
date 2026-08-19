import { Queue } from "bullmq";
import { redisConnection } from "./connection.js";

export const emailQueueu = new Queue("email-queue", {
  connection: redisConnection,
});

const addEmailJob = async (data: {
  to: string;
  subject: string;
  html: string;
}) => {
  await emailQueueu.add("send-email", data);
};
