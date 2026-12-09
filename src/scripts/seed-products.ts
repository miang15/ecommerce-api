import mongoose from "mongoose";
import Product from "../models/product.model.js";
import Category from "../models/category.model.js";
import User from "../models/user.model.js";
import connectDB from "../config/database.js";

const TOTAL_PRODUCTS = 20_000;
const BATCH_SIZE = 1_000;

const seedProducts = async (): Promise<void> => {
  await connectDB();

  const categories = await Category.find({
    isActive: true,
  }).select("_id");

  const user = await User.findOne().select("_id");

  if (categories.length === 0) {
    throw new Error("Create at least one active category first");
  }

  if (!user) {
    throw new Error("Create at least one user first");
  }

  // Remove only products created by this seed script.
  await Product.deleteMany({
    name: /^PERF_TEST_/,
  });

  const runId = Date.now();

  for (let start = 0; start < TOTAL_PRODUCTS; start += BATCH_SIZE) {
    const batchSize = Math.min(BATCH_SIZE, TOTAL_PRODUCTS - start);

    const products = Array.from({ length: batchSize }, (_, index) => {
      const number = start + index;

      return {
        name: `PERF_TEST_${runId}_${number}`,
        description: `Test product description ${number}`,
        price: Math.floor(Math.random() * 100_000) + 100,
        category: categories[number % categories.length]._id,
        stock: Math.floor(Math.random() * 500),
        image: "https://picsum.photos/200",
        imagePublicId: null,
        isActive: number % 10 !== 0,
        createdBy: user._id,
        createdAt: new Date(Date.now() - number * 60_000),
        updatedAt: new Date(),
      };
    });

    await Product.insertMany(products, {
      ordered: false,
    });

    console.log(`Inserted ${start + batchSize} / ${TOTAL_PRODUCTS}`);
  }

  console.log("Seed completed successfully");

  const count = await Product.countDocuments();

  console.log("Total products:", count);

  await mongoose.disconnect();
};

seedProducts().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
