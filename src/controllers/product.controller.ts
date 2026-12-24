import { Request, Response, NextFunction } from "express";
import Product from "../models/product.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import AppError from "../utils/AppError.js";
import Category from "../models/category.model.js";
import {
  createProductSchema,
  getProductsQuerySchema,
} from "../validators/product.validator.js";
import Review from "../models/review.model.js";

import {
  createProductWithImage,
  replaceProductImage,
} from "../services/product.service.js";
import mongoose from "mongoose";

export const createProductWithUploadedImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.file) {
      throw new AppError("A product image is required", 400);
    }

    const validation = createProductSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError("Invalid product data", 400);
    }

    const category = await Category.findOne({
      _id: validation.data.category,
      isActive: true,
    });

    if (!category) {
      throw new AppError("Category not found or inactive", 404);
    }

    const product = await createProductWithImage(
      {
        ...validation.data,
        createdBy: req.user!.userId,
      },
      req.file.buffer,
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const replaceUploadedProductImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.file) {
      throw new AppError("An image file is required", 400);
    }

    const productId = req.params.id as string;

    const product = await replaceProductImage(productId, req.file.buffer);

    res.status(200).json({
      success: true,
      message: "Product image updated successfully",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    console.log(req.user);
    const { createdBy, ...productData } = req.body;

    const category = await Category.findOne({
      _id: productData.category,
      isActive: true,
    });

    if (!category) {
      throw new AppError("Category not found or inactive", 404);
    }

    const product = await Product.create({
      ...productData,
      createdBy: req.user!.userId,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  },
);

export const getProducts = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const parsed = getProductsQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const {
      page,
      limit,
      category,
      minPrice,
      maxPrice,
      sort,
      order,
      search,
      cursor,
    } = parsed.data;

    let cursorFilter = {};

    if (cursor) {
      try {
        const decoded = JSON.parse(
          Buffer.from(cursor, "base64url").toString("utf8"),
        );

        if (
          !decoded.createdAt ||
          !mongoose.isValidObjectId(decoded.id) ||
          Number.isNaN(Date.parse(decoded.createdAt))
        ) {
          throw new Error("Invalid cursor");
        }

        const lastCreatedAt = new Date(decoded.createdAt);
        const lastId = new mongoose.Types.ObjectId(decoded.id);

        cursorFilter = {
          $or: [
            { createdAt: { $lt: lastCreatedAt } },
            {
              createdAt: lastCreatedAt,
              _id: { $lt: lastId },
            },
          ],
        };
      } catch {
        throw new AppError("Invalid pagination cursor", 400);
      }
    }

    const filter: Record<string, any> = {};

    if (category) filter.category = category;

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }

    if (search) {
      filter.name = new RegExp(search, "i");
    }

    const finalFilter = cursor ? { $and: [filter, cursorFilter] } : filter;

    const sortOrder = order === "asc" ? 1 : -1;
    const sortObj: Record<string, 1 | -1> = { [sort]: sortOrder };

    const products = await Product.find(finalFilter)
      .populate("category")
      .populate("createdBy")
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit + 1);

    const hasNextPage = products.length > limit;
    const paginatedProducts = products.slice(0, limit);

    const lastProduct = paginatedProducts.at(-1);

    const nextCursor =
      hasNextPage && lastProduct
        ? Buffer.from(
            JSON.stringify({
              createdAt: lastProduct.createdAt,
              id: lastProduct._id,
            }),
          ).toString("base64url")
        : null;

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limit);

    const productIds = products.map((product) => product._id);

    const reviewStats = await Review.aggregate([
      {
        $match: {
          product: { $in: productIds },
        },
      },
      {
        $group: {
          _id: "$product",
          averageRating: { $avg: "$rating" },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const reviewMap = new Map(
      reviewStats.map((item) => [
        item._id.toString(),
        {
          rating: Number(item.averageRating.toFixed(1)),
          reviewCount: item.reviewCount,
        },
      ]),
    );

    const productsWithReviews = products.map((product) => {
      const stats = reviewMap.get(product._id.toString());

      return {
        ...product.toObject(),
        rating: stats?.rating ?? 0,
        reviewCount: stats?.reviewCount ?? 0,
      };
    });

    res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: productsWithReviews,
      pagination: {
        page,
        limit,
        totalProducts,
        totalPages,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

export const getProductById = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const product = await Product.findById(req.params.id)
      .populate("category", "name description image")
      .populate("createdBy", "name email role");

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    const reviewStats = await Review.aggregate([
      {
        $match: {
          product: product._id,
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const stats = reviewStats[0];

    const productWithReviews = {
      ...product.toObject(),
      rating: stats ? Number(stats.averageRating.toFixed(1)) : 0,
      reviewCount: stats?.reviewCount ?? 0,
    };

    res.status(200).json({
      success: true,
      data: productWithReviews,
    });
  },
);

export const updateProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};
