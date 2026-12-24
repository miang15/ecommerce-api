import express from "express";
import productRoutes from "./routes/product.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import pgProductRoutes from "./routes/pg-product.routes.js";
import pgOrderRoutes from "./routes/pg-order.routes.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/ai", aiRoutes);

app.use("/api/pg-products", pgProductRoutes);
app.use("/api/pg-orders", pgOrderRoutes);

// Must be after routes
app.use(errorMiddleware);

export default app;
