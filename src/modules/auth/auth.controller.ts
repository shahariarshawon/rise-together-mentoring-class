import type { Request, Response } from 'express'
import { authService } from './auth.service.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import catchAsync from '../../utils/catchAsync.js'

const userLogin = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body

  const result = await authService.userLogin(email, password)

  //   res.send({
  //     success: true,
  //     message: 'log in successfully',
  //     data: result,
  //   })

  ApiResponse.success(res, 200, 'login successful', result)
})

export const authController = {
  userLogin,
}
