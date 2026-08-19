import { app } from './app.js'
import dotenv from 'dotenv'
import { env } from './config/env.js'
import http, { type Server } from 'http'
import { connectDatabase, prisma } from './lib/prisma.js'
import { transporter } from './config/mail.js'
import { connectRedis } from './lib/redis.js'
// import { emailWorker } from './workers/email.worker.js'

dotenv.config()

const port = env.port

let server: Server

const bootstrap = async () => {
  try {
    connectDatabase()
    await connectRedis()

    try {
      await transporter.verify()
      console.log('Server is ready to take our messages')
    } catch (err) {
      console.error('Verification failed:', err)
    }

    const httpServer = http.createServer(app)

    server = httpServer.listen(port, () => {
      console.log('http server is running',port)
    })

    // gracefully shutdown
    process.on('SIGTERM', () => {
      server.close(() => {
        // await emailWorker.close()
        console.log('sigterm gracefully shutdown!')
        process.exit(0)
      })
    })

    process.on('SIGINT', () => {
      server.close(() => {
        console.log('sigint gracefully shutdown!')
        process.exit(0)
      })
    })

    process.on('uncaughtException', (error) => {
      server.close(() => {
        console.log('uncaughtException gracefully shutdown!', error)
        process.exit(1)
      })
    })

    process.on('unhandledRejection', (error) => {
      server.close(() => {
        console.log('unhandledRejection gracefully shutdown!', error)
        process.exit(1)
      })
    })
  } catch (error) {
    console.error('server stopped', error)
  }
}

bootstrap()
