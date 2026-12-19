import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

const ai = new GoogleGenAI({
  apiKey: env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 15000, // 15 seconds
  },
});

export const generateAIResponse = async (question: string) => {
  try {
    const startTime = Date.now();

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: question,
      config: {
        systemInstruction:
          "You are a helpful e-commerce assistant. Answer questions in simple English. Keep answers concise.",
        maxOutputTokens: 300,
      },
    });

    const duration = Date.now() - startTime;

    console.info("Gemini request successful:", {
      model: "gemini-2.5-flash",
      durationMs: duration,
      totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
    });

    return {
      answer: response.text ?? "",
      usage: {
        inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
        totalTokens: response.usageMetadata?.totalTokenCount ?? 0,
      },
    };
  } catch (error: unknown) {
    const status =
      typeof error === "object" && error !== null && "status" in error
        ? (error as { status?: number }).status
        : undefined;

    if (status === 429) {
      throw new AppError(
        "AI service is temporarily unavailable due to usage limits. Please try again later.",
        429,
      );
    }

    if (status === 401 || status === 403) {
      throw new AppError(
        "AI service authentication failed. Please try again later.",
        502,
      );
    }

    if (status === 400) {
      throw new AppError("AI service could not process this request.", 400);
    }

    if (status && status >= 500) {
      throw new AppError(
        "AI service is temporarily unavailable. Please try again later.",
        502,
      );
    }

    throw error;
  }
};
