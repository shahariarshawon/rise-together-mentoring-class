import z from 'zod'

const envSchema = z.object({
  PORT: z.string(),
  NODE_ENV: z.string(),
  DATABASE_URL: z.string(),
  REDIS_URL: z.string(),
  SMTP_USER: z.email(),
  SMTP_PASS: z.string(),
  SMTP_HOST: z.string(),
  SMTP_PORT: z.string(),
  SMTP_FROM: z.string(),

  // payment
  SSL_STORE_ID:z.string(),
  SSL_STORE_PASSWORD:z.string(),
  SSL_IS_LIVE:z.string().default("false"),
  BACKEND_URL: z.string().url()
})

export const envValidate = () => {
  const parsedEnv = envSchema.safeParse(process.env)

  if (!parsedEnv.success) {
    console.error('env variable issue', parsedEnv.error?.flatten().fieldErrors)
    process.exit(1)
  }

  return parsedEnv.data
}
