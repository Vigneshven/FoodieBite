import { getMenuCategoryById } from "@/backend/model/restaurantOwner/menuCategoryModel";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItemById,
  getMenuItems,
  getRestaurantForMenu,
  updateMenuItem,
} from "@/backend/model/restaurantOwner/menuModel";
import {
  CreateMenuItemData,
  UpdateMenuItemData,
} from "@/backend/model/restaurantOwner/types/types";
import {
  errorResponse,
  successResponse,
} from "@/backend/utils/api/apiResponse";
import type { Request, Response } from "express";

export async function createMyMenuItem(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    const restaurant = await getRestaurantForMenu(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message:
          "Restaurant not found. Please complete your restaurant profile.",
        statusCode: 404,
      });
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return errorResponse(res, {
        message: "Invalid request body.",
        statusCode: 400,
      });
    }

    const body = req.body as CreateMenuItemData;

    if (
      typeof body.name !== "string" ||
      !body.name.trim() ||
      typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price <= 0 ||
      (body.foodType !== "veg" && body.foodType !== "non_veg")
    ) {
      return errorResponse(res, {
        message: "Please provide a valid name, price, and food type.",
        statusCode: 400,
      });
    }

    if (
      (body.description !== undefined &&
        typeof body.description !== "string") ||
      (body.categoryId !== undefined &&
        body.categoryId !== null &&
        (!Number.isInteger(body.categoryId) || body.categoryId <= 0)) ||
      (body.image !== undefined && typeof body.image !== "string") ||
      (body.isAvailable !== undefined && typeof body.isAvailable !== "boolean")
    ) {
      return errorResponse(res, {
        message: "Invalid menu item details.",
        statusCode: 400,
      });
    }

    if (body.categoryId !== undefined && body.categoryId !== null) {
      const category = await getMenuCategoryById(
        restaurant.id,
        body.categoryId,
      );

      if (!category) {
        return errorResponse(res, {
          message: "Category not found for your restaurant.",
          statusCode: 404,
        });
      }
    }

    const menuItem = await createMenuItem(restaurant.id, {
      name: body.name.trim(),
      description: body.description,
      price: body.price,
      image: body.image,
      categoryId: body.categoryId,
      foodType: body.foodType,
      isAvailable: body.isAvailable,
    });

    return successResponse(res, {
      message: "Menu Item created successfully",
      statusCode: 201,
      data: menuItem,
    });
  } catch (error) {
    console.log(error);
    return errorResponse(res, {
      message: "Something went wrong while creating the menu item.",
      statusCode: 500,
    });
  }
}

export async function getMyMenuItem(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    const restaurant = await getRestaurantForMenu(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const menuItems = await getMenuItems(restaurant.id);

    return successResponse(res, {
      message: "Menu items fetched successfully.",
      statusCode: 200,
      data: menuItems,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while fetching menu items.",
      statusCode: 500,
    });
  }
}

export async function getMyMenuItemById(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);
    const menuItemId = Number(req.params.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    if (!menuItemId || !Number.isInteger(menuItemId)) {
      return errorResponse(res, {
        message: "Invalid menu item ID",
        statusCode: 400,
      });
    }

    const restaurant = await getRestaurantForMenu(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const menuItem = await getMenuItemById(restaurant.id, menuItemId);

    if (!menuItem) {
      return errorResponse(res, {
        message: "menu items not found.",
        statusCode: 404,
      });
    }

    return successResponse(res, {
      message: "Menu items fetched successfully.",
      statusCode: 200,
      data: menuItem,
    });
  } catch (error) {
    console.log(error);
    return errorResponse(res, {
      message: "Something went wrong while fetching menu items.",
      statusCode: 500,
    });
  }
}

export async function updateMenuItems(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);
    const menuItemId = Number(req.params.id);
    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }
    if (!menuItemId || !Number.isInteger(menuItemId)) {
      return errorResponse(res, {
        message: "Invalid menu item ID",
        statusCode: 400,
      });
    }
    const restaurant = await getRestaurantForMenu(ownerId);
    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }
    const existingMenuItem = await getMenuItemById(restaurant.id, menuItemId);
    if (!existingMenuItem) {
      return errorResponse(res, {
        message: "menu items not found.",
        statusCode: 404,
      });
    }
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return errorResponse(res, {
        message: "Invalid request body.",
        statusCode: 400,
      });
    }
    const body = req.body as UpdateMenuItemData;
    const data: UpdateMenuItemData = {};
    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return errorResponse(res, {
          message: "Please provide a valid menu item name.",
          statusCode: 400,
        });
      }
      data.name = body.name.trim();
    }
    if (body.description !== undefined) {
      if (typeof body.description !== "string" || !body.description.trim()) {
        return errorResponse(res, {
          message: "Invalid description.",
          statusCode: 400,
        });
      }
      data.description = body.description;
    }
    if (body.price !== undefined) {
      if (
        typeof body.price !== "number" ||
        !Number.isFinite(body.price) ||
        body.price <= 0
      ) {
        return errorResponse(res, {
          message: "Please provide a valid price.",
          statusCode: 400,
        });
      }
      data.price = body.price;
    }
    if (body.image !== undefined) {
      if (typeof body.image !== "string") {
        return errorResponse(res, {
          message: "Invalid image.",
          statusCode: 400,
        });
      }
      data.image = body.image;
    }
    if (body.categoryId !== undefined) {
      if (body.categoryId !== null) {
        if (
          body.categoryId !== null &&
          (!Number.isInteger(body.categoryId) || body.categoryId <= 0)
        ) {
          return errorResponse(res, {
            message: "Invalid category ID.",
            statusCode: 400,
          });
        }
        const category = await getMenuCategoryById(
          restaurant.id,
          body.categoryId,
        );

        if (!category) {
          return errorResponse(res, {
            message: "Category not found for your restaurant.",
            statusCode: 404,
          });
        }
      }
      data.categoryId = body.categoryId;
    }
    if (body.foodType !== undefined) {
      if (body.foodType !== "veg" && body.foodType !== "non_veg") {
        return errorResponse(res, {
          message: "Invalid food type.",
          statusCode: 400,
        });
      }
      data.foodType = body.foodType;
    }
    if (body.isAvailable !== undefined) {
      if (typeof body.isAvailable !== "boolean") {
        return errorResponse(res, {
          message: "Invalid availability status.",
          statusCode: 400,
        });
      }
      data.isAvailable = body.isAvailable;
    }
    if (Object.keys(data).length === 0) {
      return errorResponse(res, {
        message: "Please provide at least one field to update.",
        statusCode: 400,
      });
    }
    const updatedMenuItem = await updateMenuItem(
      restaurant.id,
      menuItemId,
      data,
    );
    if (!updatedMenuItem) {
      return errorResponse(res, {
        message: "Menu item not be updated or not found",
        statusCode: 404,
      });
    }
    return successResponse(res, {
      message: "Menu item updated successfully.",
      statusCode: 200,
      data: updatedMenuItem,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while updating the menu item",
      statusCode: 500,
    });
  }
}

export async function deleteMyMenuItem(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);
    const menuItemId = Number(req.params.id);
    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }
    if (!menuItemId || !Number.isInteger(menuItemId)) {
      return errorResponse(res, {
        message: "Invalid menu item ID",
        statusCode: 400,
      });
    }
    const restaurant = await getRestaurantForMenu(ownerId);
    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const result = await deleteMenuItem(restaurant.id, menuItemId);

    if (result.count === 0) {
      return errorResponse(res, {
        message: "Menu Item not found",
        statusCode: 404,
      });
    }

    return successResponse(res, {
      message: "Menu item deleted successfully",
      statusCode: 200,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while deleting menu items",
      statusCode: 500,
    });
  }
}
