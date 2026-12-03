import {
  createMyMenuCategory,
  deleteMyMenuCategory,
  getMyMenuCategories,
  getMyMenuCategoryById,
  updateMyMenuCategory,
} from "@/backend/controller/restaurantOwner/menuCategoryController";
import {
  createMyMenuItem,
  deleteMyMenuItem,
  getMyMenuItem,
  getMyMenuItemById,
  updateMenuItems,
} from "@/backend/controller/restaurantOwner/menuController";
import {
  createMyRestaurant,
  getMyRestaurant,
  updateMyRestaurant,
} from "@/backend/controller/restaurantOwner/restaurantController";
import { menuItemUpload } from "@/backend/middleware/menuItemUploads";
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

// Menu Category Routes
router.post(
  "/menu/categories",
  requireAuth,
  requireRole("restaurant_owner"),
  createMyMenuCategory,
);

router.get(
  "/menu/categories",
  requireAuth,
  requireRole("restaurant_owner"),
  getMyMenuCategories,
);

router.get(
  "/menu/categories/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  getMyMenuCategoryById,
);

router.patch(
  "/menu/categories/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  updateMyMenuCategory,
);

router.delete(
  "/menu/categories/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  deleteMyMenuCategory,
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

// menu items

router.post(
  "/menu",
  requireAuth,
  requireRole("restaurant_owner"),
  menuItemUpload.single("image"),
  createMyMenuItem,
);

router.patch(
  "/menu/:id",
  requireAuth,
  requireRole("restaurant_owner"),
  menuItemUpload.single("image"),
  updateMenuItems,
);

export default router;
