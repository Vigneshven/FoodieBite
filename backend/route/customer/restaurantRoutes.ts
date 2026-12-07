import {
  getRestaurantById,
  getRestaurants,
} from "@/backend/controller/customer/restaurantController";
import { Router } from "express";

const router = Router();

router.get("/restaurants", getRestaurants);
router.get("/restaurants/:id", getRestaurantById);

export default router;
