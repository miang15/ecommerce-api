import { prisma } from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";

type OrderItemInput = {
  productId: number;
  quantity: number;
};

export const getOrdersWithUsers = async () => {
  return prisma.orders.findMany({
    include: {
      users: true,
    },
  });
};

export const getOrdersWithDetails = async () => {
  return prisma.orders.findMany({
    include: {
      users: true,
      order_items: {
        include: {
          products: true,
        },
      },
    },
  });
};

export const createPgOrder = async (
  userId: number,
  items: OrderItemInput[],
) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.users.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return null;
    }

    const products = await tx.products.findMany({
      where: {
        id: {
          in: items.map((item) => item.productId),
        },
      },
    });

    if (products.length !== items.length) {
      return null;
    }

    const productsMap = new Map(
      products.map((product) => [product.id, product]),
    );

    let total = new Prisma.Decimal(0);

    for (const item of items) {
      const product = productsMap.get(item.productId)!;

      total = total.plus(product.price.mul(item.quantity));
    }

    return tx.orders.create({
      data: {
        total,
        users: {
          connect: { id: userId },
        },
        order_items: {
          create: items.map((item) => {
            const product = productsMap.get(item.productId)!;

            return {
              quantity: item.quantity,
              price: product.price,
              products: {
                connect: { id: item.productId },
              },
            };
          }),
        },
      },
      include: {
        users: true,
        order_items: {
          include: {
            products: true,
          },
        },
      },
    });
  });
};
