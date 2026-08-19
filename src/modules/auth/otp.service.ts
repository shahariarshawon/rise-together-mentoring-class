import { createHash } from "node:crypto";
import { AppError } from "../../utils/AppError.js";
import { redisClient } from "../../lib/redis.js";
import { sendEmail } from "../../services/email.service.js";
import { otpTemp } from "../../templates/otpTemp.js";
import status from "http-status";
// import status from "http-status";

const otpTTL = 120; //in seconds

const normalizeEmail = (email: string) => {
  return email.trim().toLowerCase();
};

const getOTPKey = (email: string) => {
  return `otp: ${normalizeEmail(email)}`;
};

const generateOTPKey = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const hashOTPKey = (otp: string) => {
  return createHash("sha256").update(otp).digest("hex");
};

const sendOTPKey = async (email: string) => {
  if (!email) {
    throw new AppError(status.BAD_REQUEST, "Email is Required");
  }

  const normalizedEmail = normalizeEmail(email);

  // generate OTP
  const otp = generateOTPKey();

  // hash otp before storing
  const hashedOTP = hashOTPKey(otp);

  // get otp key
  const key = getOTPKey(normalizedEmail);

  // store in redis with ttl
  await redisClient.set(key, hashedOTP, {
    EX: otpTTL,
  });

  try {
    await sendEmail({
      to: normalizedEmail,
      subject: "OTP Verification Code",
      html: otpTemp(otp, otpTTL),
    });
  } catch (error) {
    await redisClient.del(key);
    throw error;
  }
};

const verifyOTP = async (email: string, otp: string) => {
  if (!email || !otp) {
    throw new AppError(status.BAD_REQUEST, "Email and OTP are Required");
  }

  const normalizedEmail = normalizeEmail(email);
  const key = getOTPKey(normalizedEmail);

  const storedOTP = await redisClient.get(key);

  if (!storedOTP) {
    throw new AppError(status.NOT_FOUND, "OTP Not Found or Expired");
  }
  //  hash oTP
  const hashedUserOTP = hashOTPKey(otp);

  // compare
  if (storedOTP !== hashedUserOTP) {
    throw new AppError(status.BAD_REQUEST, "Inavalid OTP");
  }

  // otp delete after one time use
  await redisClient.del(key);
  return {
    verified: true,
    email: normalizedEmail,
  };
};

export const otpService = {
  sendOTPKey,
  verifyOTP,
};
