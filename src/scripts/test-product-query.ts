import mongoose from "mongoose";
import Product from "../models/product.model.js";
import Category from "../models/category.model.js";
import connectDB from "../config/database.js";

const testProductQuery = async (): Promise<void> => {
  try {
    await connectDB();

    // Get an existing active category
    const category = await Category.findOne({
      isActive: true,
    }).select("_id");

    if (!category) {
      throw new Error("No active category found");
    }

    console.log("Testing category:", category._id);

    // Run the query and inspect its execution plan
    const result = await Product.find({
      category: category._id,
      price: { $gte: 1000, $lte: 50000 },
    })
      .sort({ price: 1 })
      .limit(20)
      .explain("executionStats");

    console.dir(result, { depth: null });
  } catch (error) {
    console.error("Query test failed:", error);
  } finally {
    await mongoose.disconnect();
  }
};

testProductQuery();
