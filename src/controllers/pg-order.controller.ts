import { getOrdersWithDetails } from "../services/pg-order.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import { Request, Response } from "express";
import AppError from "../utils/AppError.js";
import { createPgOrder } from "../services/pg-order.service.js";
import { createPgOrderSchema } from "../validators/pg-order.validator.js";

export const createPgOrderController = asyncHandler(
  async (req: Request, res: Response) => {
    const validation = createPgOrderSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError("Invalid order data", 400);
    }

    const { userId, items } = validation.data;

    const order = await createPgOrder(userId, items);

    if (!order) {
      throw new AppError("User or one or more products were not found", 404);
    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  },
);

export const getPgOrders = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const orders = await getOrdersWithDetails();

    res.status(200).json({
      success: true,
      message: "PostgreSQL orders fetched successfully",
      data: orders,
    });
  },
);
