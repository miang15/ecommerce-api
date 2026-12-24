import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { generateAIResponse } from "../services/ai.service.js";
import AppError from "../utils/AppError.js";
import { askAIValidator } from "../validators/ai.validator.js";
import AiUsage from "../models/aiUsage.model.js";

export const askAI = asyncHandler(async (req: Request, res: Response) => {
  const validation = askAIValidator.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.flatten().fieldErrors,
    });
    return;
  }

  const monthStart = res.locals.aiUsageMonthStart as Date;

  let result;

  try {
    result = await generateAIResponse(validation.data.question);
  } catch (error) {
    // Gemini failed, so refund the reserved request.
    try {
      await AiUsage.findOneAndUpdate(
        {
          userId: req.user!.userId,
          monthStart,
        },
        {
          $inc: {
            requestCount: -1,
          },
        },
      );
    } catch (refundError) {
      console.error("Failed to refund AI request quota:", refundError);
    }

    throw error;
  }

  // Gemini succeeded. Save actual token usage.
  try {
    await AiUsage.findOneAndUpdate(
      {
        userId: req.user!.userId,
        monthStart,
      },
      {
        $inc: {
          inputTokens: result.usage.inputTokens,
          outputTokens: result.usage.outputTokens,
          totalTokens: result.usage.totalTokens,
        },
      },
    );
  } catch (usageError) {
    console.error("Failed to save Gemini token usage:", {
      userId: req.user!.userId,
      monthStart,
      error: usageError,
    });
  }

  res.status(200).json({
    success: true,
    answer: result.answer,
    usage: result.usage,
  });
});

export const getAIUsage = asyncHandler(async (req: Request, res: Response) => {
  const now = new Date();

  const monthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );

  const usage = await AiUsage.findOne({
    userId: req.user!.userId,
    monthStart,
  });

  const requestLimit = 100;
  const requestCount = usage?.requestCount ?? 0;

  res.status(200).json({
    success: true,
    usage: {
      requestCount,
      requestLimit,
      remainingRequests: Math.max(0, requestLimit - requestCount),
      inputTokens: usage?.inputTokens ?? 0,
      outputTokens: usage?.outputTokens ?? 0,
      totalTokens: usage?.totalTokens ?? 0,
    },
  });
});
