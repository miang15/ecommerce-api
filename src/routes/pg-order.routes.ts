import { Router } from "express";
import {
  getPgOrders,
  createPgOrderController,
} from "../controllers/pg-order.controller.js";

const router = Router();

router.get("/", getPgOrders);
router.post("/", createPgOrderController);

export default router;
