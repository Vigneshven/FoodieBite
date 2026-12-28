import type { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { errorResponse } from "../../utils/api/apiResponse";

export function validateRequest(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return errorResponse(res, {
        message: "validation failed",
        statusCode: 400,
      });
    }

    req.body = result.data;

    next();
  };
}
