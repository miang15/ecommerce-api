import { z } from "zod";

export const createPgOrderSchema = z
  .object({
    userId: z.number().int().positive(),

    items: z
      .array(
        z.object({
          productId: z.number().int().positive(),
          quantity: z.number().int().positive(),
        }),
      )
      .min(1),
  })
  .refine(
    (data) =>
      new Set(data.items.map((item) => item.productId)).size ===
      data.items.length,
    {
      message: "Duplicate products are not allowed",
    },
  );
