import { Router } from "express";
import {
  getPgProducts,
  getPgProductById,
  createPgProduct,
  updatePgProduct,
  deletePgProduct,
  getFilteredPgProductsController,
} from "../controllers/pg-product.controller.js";

const router = Router();

router.post("/", createPgProduct);
router.get("/", getPgProducts);
router.get("/search", getFilteredPgProductsController);
router.get("/:id", getPgProductById);
router.patch("/:id", updatePgProduct);
router.delete("/:id", deletePgProduct);

export default router;
