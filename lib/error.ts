import { NextApiRequest, NextApiResponse } from "next";
import * as z from "zod";

export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number = 500, message = "ApiError") {
    super(message);
    this.statusCode = statusCode;
  }
}

export type ValidationErrorDto = {
  message: string;
  issues: z.core.$ZodIssue[];
};

export type ErrorDto = {
  message: string;
};

export type ApiErrorDto = ValidationErrorDto | ErrorDto;

export function errorMiddleware(
  err: unknown,
  req: NextApiRequest,
  res: NextApiResponse<ApiErrorDto>,
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      message: err.message,
    } satisfies ApiErrorDto);
  }
  if (err instanceof z.ZodError) {
    return res.status(400).json({
      message: "Validation error",
      issues: err.issues,
    } satisfies ValidationErrorDto);
  }
  console.error(err);
  return res.status(500).json({
    message: "Unexpected error",
  } satisfies ErrorDto);
}
