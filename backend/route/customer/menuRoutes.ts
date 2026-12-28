import { getRestaurantMenu } from "@/backend/controller/customer/menuController";
import { Router } from "express";

const router = Router();

router.get("/:restaurantId", getRestaurantMenu);

export default router;
