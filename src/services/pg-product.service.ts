import { prisma } from "../config/prisma.js";

export const getAllPgProducts = async () => {
  return prisma.products.findMany({
    orderBy: {
      id: "desc",
    },
  });
};

export const getPgProductById = async (id: number) => {
  return prisma.products.findUnique({
    where: { id },
  });
};

export const createPgProduct = async (productData: {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  category?: string;
}) => {
  return prisma.products.create({
    data: productData,
  });
};

export const updatePgProduct = async (
  id: number,
  productData: {
    name?: string;
    description?: string;
    price?: number;
    stock?: number;
    category?: string;
  },
) => {
  return prisma.products.update({
    where: { id },
    data: productData,
  });
};

export const deletePgProduct = async (id: number) => {
  return prisma.products.delete({
    where: { id },
  });
};

export const getFilteredPgProducts = async ({
  category,
  minPrice,
  maxPrice,
  page,
  limit,
  sortBy,
  sortOrder,
}: {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
  sortBy: "price" | "name" | "created_at";
  sortOrder: "asc" | "desc";
}) => {
  const skip = (page - 1) * limit;

  const where = {
    ...(category && { category }),
    price: {
      ...(minPrice !== undefined && { gte: minPrice }),
      ...(maxPrice !== undefined && { lte: maxPrice }),
    },
  };

  const [products, total] = await prisma.$transaction([
    prisma.products.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip,
      take: limit,
    }),
    prisma.products.count({ where }),
  ]);

  return {
    products,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};
