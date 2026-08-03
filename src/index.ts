// import type { Application, Request, Response } from 'express'
// import express from 'express'
// import cors from 'cors'
// import cookieParser from 'cookie-parser'
// import dotenv from 'dotenv'

// const app: Application = express()

// app.use(cors())
// app.use(express.json())
// app.use(cookieParser())

// dotenv.config()

// app.get('/', (req: Request, res: Response) => {
//   console.log('app is running')

//   res.send({
//     success: true,
//     message: 'app is running',
//   })
// })

// // ------------------- business logic ------------------

// // auth.route.ts
// app.post('/login', async (req: Request, res: Response) => {
//   // controller.ts (initial part)
//   const { email, password } = req.body

//   // const user = await db.collections("users").findOne({
//   // email:email})

//   //   auth.service.ts

//   const user = {
//     email: 'akm@gmail.com',
//     password: 123456,
//   }

//   if (!user) throw new Error('user not found!')
//   if (user.email !== email || user.password !== password)
//     throw new Error('Invalid email or password')

//   //   auth.controller.ts (last part)

//   res.send({
//     success: true,
//     message: 'log in successfully',
//     data: user,
//   })
// })

// const port = process.env.PORT || 5000

// app.listen(port, () => {
//   console.log('server is running')
// })
