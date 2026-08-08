import { app } from './app.js'
import dotenv from 'dotenv'
import { env } from './config/env.js'
import http, { type Server } from 'http'

dotenv.config()

const port = env.port

let server: Server

const bootstrap = async () => {
  try {
    const httpServer = http.createServer()

    server = httpServer.listen(port, () => {
      console.log('http server is running')
    })

    // gracefully shutdown
    process.on('SIGTERM', () => {
      server.close(() => {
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
