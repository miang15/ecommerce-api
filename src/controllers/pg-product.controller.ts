import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import {
  getAllPgProducts,
  getPgProductById as findPgProductById,
} from "../services/pg-product.service.js";
import {
  createPgProductSchema,
  updatePgProductSchema,
} from "../validators/pg-product.validator.js";
import {
  createPgProduct as createProduct,
  updatePgProduct as updateProduct,
  deletePgProduct as removeProduct,
  getFilteredPgProducts,
} from "../services/pg-product.service.js";
import { Prisma } from "../generated/prisma/client.js";

const handlePrismaError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2025") {
      throw new AppError("Product not found", 404);
    }

    if (error.code === "P2003") {
      throw new AppError(
        "Cannot delete product because it is used in existing orders",
        409,
      );
    }
  }

  throw error;
};

export const getPgProducts = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const products = await getAllPgProducts();

    res.status(200).json({
      success: true,
      message: "PostgreSQL products fetched successfully",
      data: products,
    });
  },
);

export const getPgProductById = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid product ID", 400);
    }

    const product = await findPgProductById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  },
);

export const createPgProduct = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const validation = createPgProductSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError("Invalid product data", 400);
    }

    const product = await createProduct(validation.data);

    res.status(201).json({
      success: true,
      message: "PostgreSQL product created successfully",
      data: product,
    });
  },
);

export const updatePgProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid product ID", 400);
    }

    const validation = updatePgProductSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError("Invalid product data", 400);
    }

    let product;

    try {
      product = await updateProduct(id, validation.data);
    } catch (error) {
      handlePrismaError(error);
    }
    res.status(200).json({
      success: true,
      data: product,
    });
  },
);

export const deletePgProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid product ID", 400);
    }

    try {
      await removeProduct(id);
    } catch (error) {
      handlePrismaError(error);
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  },
);

export const getFilteredPgProductsController = asyncHandler(
  async (req: Request, res: Response) => {
    const category =
      typeof req.query.category === "string" ? req.query.category : undefined;

    const minPrice =
      req.query.minPrice !== undefined ? Number(req.query.minPrice) : undefined;

    const maxPrice =
      req.query.maxPrice !== undefined ? Number(req.query.maxPrice) : undefined;

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const sortBy =
      typeof req.query.sortBy === "string" ? req.query.sortBy : "created_at";

    const sortOrder =
      typeof req.query.sortOrder === "string" ? req.query.sortOrder : "desc";

    const allowedSortFields = ["price", "name", "created_at"];
    const allowedSortOrders = ["asc", "desc"];

    if (
      !allowedSortFields.includes(sortBy) ||
      !allowedSortOrders.includes(sortOrder)
    ) {
      throw new AppError("Invalid sorting parameters", 400);
    }
    if (
      (minPrice !== undefined &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== undefined &&
        (!Number.isFinite(maxPrice) || maxPrice < 0)) ||
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      throw new AppError("Invalid query parameters", 400);
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      throw new AppError("minPrice cannot exceed maxPrice", 400);
    }

    const result = await getFilteredPgProducts({
      category,
      minPrice,
      maxPrice,
      page,
      limit,
      sortBy: sortBy as "price" | "name" | "created_at",
      sortOrder: sortOrder as "asc" | "desc",
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  },
);
