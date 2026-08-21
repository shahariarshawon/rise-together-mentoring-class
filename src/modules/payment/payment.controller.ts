import type { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync.js";
import { paymentSchema } from "./payment.validation.js";
import {
  confirmPaymentService,
  getPaymentStatus,
  initPaymentService,
  markFailedPayment,
} from "./payment.service.js";
import status from "http-status";
import { ApiResponse } from "../../utils/ApiResponse.js";

// init payment controller
const initPayment = catchAsync(async (req: Request, res: Response) => {
  const data = paymentSchema.parse(req.body);
  const result = await initPaymentService(data);
  ApiResponse.success(res, status.OK, "Payment init successfully", result);
});

// success controller
const successPayment = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  const result = await confirmPaymentService(payload);
  ApiResponse.success(res, status.OK, "Payment success", result);
});

// failed controller
const failedPayment = catchAsync(async (req: Request, res: Response) => {
  const transactionId =
    req.body?.tran_id || req.body?.transactionId || req.body?.tranId || String(req.query?.tran_id || "");
  const result = await markFailedPayment(transactionId, "FAILED");
  ApiResponse.success(res, status.OK, "Payment failed", result);
});

// cancel controller
const cancelPayment = catchAsync(async (req: Request, res: Response) => {
  const transactionId =
    req.body?.tran_id || req.body?.transactionId || req.body?.tranId || String(req.query?.tran_id || "");
  const result = await markFailedPayment(transactionId, "CANCELLED");
  ApiResponse.success(res, status.OK, "Payment canceled", result);
});

// status controller
const statusPayment = catchAsync(async (req: Request, res: Response) => {
  const transactionId = String(req.params.transactionId || "");
  const result = await getPaymentStatus(transactionId);
  ApiResponse.success(res, status.OK, "Payment status", result);
});

export const paymentController = {
  initPayment,
  successPayment,
  failedPayment,
  cancelPayment,
  statusPayment,
};
