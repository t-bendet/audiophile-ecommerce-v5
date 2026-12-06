import { AppError, ErrorCode } from "@repo/domain";
import { RequestHandler } from "express";
import { ZodType } from "zod";
import catchAsync from "../utils/catchAsync.js";
import { zodIssuesToDetails } from "../utils/zodDetails.js";

export const validateSchema = (schema: ZodType): RequestHandler =>
  catchAsync(async (req, _res, next) => {
    const parsedRequest = schema.safeParse({
      params: req.params,
      body: req.body,
      query: req.query,
    });

    if (!parsedRequest.success) {
      const message = `Validation failed: ${parsedRequest.error.issues.length} error(s)`;
      const details = zodIssuesToDetails(parsedRequest.error);

      return next(
        new AppError(message, ErrorCode.VALIDATION_ERROR, undefined, details),
      );
    }

    req.verified = parsedRequest.data;

    return next();
  });
