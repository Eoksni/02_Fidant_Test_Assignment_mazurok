import { NextApiRequest, NextApiResponse } from "next";
import * as z from "zod";

export type ValidationError = {
  message: string;
  issues: z.core.$ZodIssue[];
};

export type UnexpectedError = {
  message: "Unexpected error";
  error: unknown;
};

export type AppError = ValidationError | UnexpectedError;

export function errorMiddleware(
  err: unknown,
  req: NextApiRequest,
  res: NextApiResponse<AppError>,
) {
  if (err instanceof z.ZodError) {
    return res
      .status(400)
      .json({
        message: "Validation error",
        issues: err.issues,
      } satisfies ValidationError);
  }
  console.error(err);
  return res
    .status(500)
    .json({
      message: "Unexpected error",
      error: err,
    } satisfies UnexpectedError);
}
