import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import catchAsync from "../../utils/catchAsync.js";
import { redisService } from "./redis.service.js";

const setValue = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    // console.log("hello redis 1");
    const result = await redisService.setValue(req.body);
    // console.log("hello redis 2");
    // console.log(result);

    ApiResponse.success(res, 200, "Redis value set successfully", result);
  },
);

const getValue = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key } = req.params;
    const result = await redisService.getValue(key as string);
    ApiResponse.success(res, 200, "Redis value get successfully", result);
  },
);

const deleteValue = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { key } = req.params;
    const result = await redisService.deleteValue(key as string);
    ApiResponse.success(res, 200, "Redis value deleted successfully", result);
  },
);

const dataTypes = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const result = await redisService.dataTypes();
    ApiResponse.success(res, 200, "Redis data types successfully", result);
  },
);

export const redisController = {
  setValue,
  getValue,
  deleteValue,
  dataTypes,
};
