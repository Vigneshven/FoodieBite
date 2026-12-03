import { createMyMenuItem, deleteMyMenuItem, getMyMenuItem, getMyMenuItemById, updateMenuItems } from "@/backend/controller/restaurantOwner/menuController";
import { createMyRestaurant, getMyRestaurant, updateMyRestaurant } from "@/backend/controller/restaurantOwner/restaurantController";
import { requireAuth } from "@/backend/middleware/requireAuth";
import { requireRole } from "@/backend/middleware/requireRole";
import { restaurantUpload } from "@/backend/middleware/restaurantUploads";
import { Router } from "express";

const router = Router();

router.get(
  "/restaurant",
  requireAuth,
  requireRole("restaurant_owner"),
  getMyRestaurant,
);

router.patch(
  "/restaurant",
  requireAuth,
  requireRole("restaurant_owner"),
  restaurantUpload.fields([
    { name: "logo", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  updateMyRestaurant,
);

router.post(
  "/restaurant",
  requireAuth,
  requireRole("restaurant_owner"),
  restaurantUpload.fields([
    { name: "logo", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  createMyRestaurant,
);

// menu routes

router.post(
  "/menu",
  requireAuth,
  requireRole("restaurant_owner"),
  createMyMenuItem,
);

router.get(
  "/menu",
  requireAuth,
  requireRole("restaurant_owner"),
  getMyMenuItem,
);

router.get(
  "/menu/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  getMyMenuItemById,
);

router.patch(
  "/menu/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  updateMenuItems,
);

router.delete(
  "/menu/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  deleteMyMenuItem,
);

export default router;
