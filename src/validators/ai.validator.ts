import { z } from "zod";

export const askAIValidator = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Question is required")
    .max(1000, "Question cannot exceed 1000 characters"),
});
