import type { Request, Response } from "express";
import { authService } from "./auth.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import catchAsync from "../../utils/catchAsync.js";
import { otpService } from "./otp.service.js";

const userLogin = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;

  const result = await authService.userLogin(data);

  ApiResponse.success(res, 200, "login successful", result);
});

const userRegister = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;

  const result = await authService.userRegister(data);

  ApiResponse.success(res, 200, "user registered successfully!", result);
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.body;

  const result = await authService.deleteUser(id);

  ApiResponse.success(res, 200, "user deleted successfully!", result);
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.body;
  const data = req.body;

  const result = await authService.updateUser(id, data);

  ApiResponse.success(res, 200, "user updated successfully!", result);
});

const getUser = catchAsync(async (req: Request, res: Response) => {
  // const { id } = req.body;
  const result = await authService.getUser();

  ApiResponse.success(res, 200, "user retrieved successfully!", result);
});

const sendMail = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.sendMail();

  ApiResponse.success(res, 200, "mail sent successfully!", result);
});

// send otp
const sendOTP = catchAsync(async (req: Request, res: Response) => {
  const { email } = req.body;
  const result = await otpService.sendOTPKey(email);

  ApiResponse.success(res, 200, "OTP Sent Successfully", result);
});

// verify otp
const verifyOTP = catchAsync(async (req: Request, res: Response) => {
  const { email, otp } = req.body;
  const result = await otpService.verifyOTP(email, otp);
  ApiResponse.success(res, 200, "OTP Verified Successfully", result);
});

export const authController = {
  userLogin,
  userRegister,
  deleteUser,
  updateUser,
  getUser,
  sendMail,
  sendOTP,
  verifyOTP,
};
