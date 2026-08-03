import { response, type Response } from 'express'

const success = (res: Response, statusCode: number, message: string, data: any) => {
  return res.status(statusCode).json({
    success: true,
    statusCode,
    message,
    data,
  })
}
const error = (res: Response, statusCode: number, message: string, error: any) => {
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  })
}

export const ApiResponse = {
  success,
  error,
}
