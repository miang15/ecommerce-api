import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import AiUsage from "../models/aiUsage.model.js";
import AppError from "../utils/AppError.js";
import { askAIValidator } from "../validators/ai.validator.js";

const MONTHLY_REQUEST_LIMIT = 100;

const aiQuotaMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = askAIValidator.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    if (!req.user?.userId) {
      next(new AppError("Authentication required", 401));
      return;
    }

    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const now = new Date();
    const monthStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );

    const filter = {
      userId,
      monthStart,
      requestCount: { $lt: MONTHLY_REQUEST_LIMIT },
    };

    // First, try to increment an existing monthly usage record.
    let usage = await AiUsage.findOneAndUpdate(
      filter,
      { $inc: { requestCount: 1 } },
      { new: true },
    );

    if (!usage) {
      try {
        // No record exists yet, so create the first monthly record.
        usage = await AiUsage.create({
          userId,
          monthStart,
          requestCount: 1,
        });
      } catch (error: unknown) {
        // Another simultaneous request may have created the record.
        const isDuplicateKey =
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === 11000;

        if (!isDuplicateKey) {
          throw error;
        }

        // Retry against the record created by the other request.
        usage = await AiUsage.findOneAndUpdate(
          filter,
          { $inc: { requestCount: 1 } },
          { new: true },
        );
      }
    }

    if (!usage) {
      next(
        new AppError(
          "Monthly AI request limit reached. Please try again next month.",
          429,
        ),
      );
      return;
    }

    res.locals.aiUsageMonthStart = monthStart;
    next();
  } catch (error) {
    next(error);
  }
};

export default aiQuotaMiddleware;
