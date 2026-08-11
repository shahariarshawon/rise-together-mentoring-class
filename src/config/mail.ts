import { env } from './env.js'
import nodemailer from 'nodemailer'

// Create a transporter using SMTP
export const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: Number(env.smtpPort),
  secure: Number(env.smtpPort) === 465, // true for only 465
  auth: {
    user: env.smtpUser,
    pass: env.smtpPass,
  },
})
