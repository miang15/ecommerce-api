import { prisma } from "../config/prisma.js";

async function main() {
  const products = await prisma.products.findMany({
    where: {
      category: "Mobile",
      is_active: true,
    },
    select: {
      id: true,
      name: true,
      price: true,
      stock: true,
    },
    orderBy: {
      price: "desc",
    },
    take: 10,
  });

  console.log(products);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
