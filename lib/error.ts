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
