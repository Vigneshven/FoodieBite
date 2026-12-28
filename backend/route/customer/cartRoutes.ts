import {
  addToCart,
  deleteCartItem,
  getMyCarts,
  updateCartItem,
} from "@/backend/controller/customer/cartController";
import { requireAuth } from "@/backend/middleware/requireAuth";
import { Router } from "express";

const router = Router();

router.post("/cart", requireAuth, addToCart);

router.get("/cart", requireAuth, getMyCarts);

router.patch("/cart/:cartItemId", requireAuth, updateCartItem);

router.delete("/cart/:cartItemId", requireAuth, deleteCartItem);

export default router;
