import { NextApiRequest, NextApiResponse } from "next";
import z from "zod";
import { ApiError, ApiErrorDto, ErrorDto, ValidationErrorDto } from "./error";

export function errorMiddleware(
  err: unknown,
  req: NextApiRequest,
  res: NextApiResponse<ApiErrorDto>,
) {
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) console.error(err);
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
