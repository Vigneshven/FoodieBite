import {
  createMenuCategory,
  deleteMenuCategory,
  getMenuCategories,
  getMenuCategoryById,
  getRestaurantForMenuCategory,
  updateMenuCategory,
} from "@/backend/model/restaurantOwner/menuCategoryModel";
import type {
  CreateMenuCategoryData,
  UpdateMenuCategoryData,
} from "@/backend/model/restaurantOwner/types/types";
import {
  errorResponse,
  successResponse,
} from "@/backend/utils/api/apiResponse";
import type { Request, Response } from "express";

export async function createMyMenuCategory(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    const restaurant = await getRestaurantForMenuCategory(ownerId);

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

    const body = req.body as CreateMenuCategoryData;

    if (typeof body.name !== "string" || !body.name.trim()) {
      return errorResponse(res, {
        message: "Please provide a valid category name.",
        statusCode: 400,
      });
    }

    const category = await createMenuCategory(restaurant.id, {
      name: body.name.trim(),
    });

    return successResponse(res, {
      message: "Menu category created successfully.",
      statusCode: 201,
      data: category,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while creating the category.",
      statusCode: 500,
    });
  }
}

export async function getMyMenuCategories(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    const restaurant = await getRestaurantForMenuCategory(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const categories = await getMenuCategories(restaurant.id);

    return successResponse(res, {
      message: "Menu categories fetched successfully.",
      statusCode: 200,
      data: categories,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while fetching categories.",
      statusCode: 500,
    });
  }
}

export async function getMyMenuCategoryById(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);
    const categoryId = Number(req.params.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    if (!categoryId || !Number.isInteger(categoryId)) {
      return errorResponse(res, {
        message: "Invalid category ID.",
        statusCode: 400,
      });
    }

    const restaurant = await getRestaurantForMenuCategory(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const category = await getMenuCategoryById(restaurant.id, categoryId);

    if (!category) {
      return errorResponse(res, {
        message: "Category not found.",
        statusCode: 404,
      });
    }

    return successResponse(res, {
      message: "Menu category fetched successfully.",
      statusCode: 200,
      data: category,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while fetching the category.",
      statusCode: 500,
    });
  }
}

export async function updateMyMenuCategory(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);
    const categoryId = Number(req.params.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    if (!categoryId || !Number.isInteger(categoryId)) {
      return errorResponse(res, {
        message: "Invalid category ID.",
        statusCode: 400,
      });
    }

    const restaurant = await getRestaurantForMenuCategory(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const existingCategory = await getMenuCategoryById(
      restaurant.id,
      categoryId,
    );

    if (!existingCategory) {
      return errorResponse(res, {
        message: "Category not found.",
        statusCode: 404,
      });
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return errorResponse(res, {
        message: "Invalid request body.",
        statusCode: 400,
      });
    }

    const body = req.body as UpdateMenuCategoryData;

    if (typeof body.name !== "string" || !body.name.trim()) {
      return errorResponse(res, {
        message: "Please provide a valid category name.",
        statusCode: 400,
      });
    }

    const result = await updateMenuCategory(restaurant.id, categoryId, {
      name: body.name.trim(),
    });

    if (result.count === 0) {
      return errorResponse(res, {
        message: "Category could not be updated.",
        statusCode: 404,
      });
    }

    const updatedCategory = await getMenuCategoryById(
      restaurant.id,
      categoryId,
    );

    return successResponse(res, {
      message: "Menu category updated successfully.",
      statusCode: 200,
      data: updatedCategory,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while updating the category.",
      statusCode: 500,
    });
  }
}

export async function deleteMyMenuCategory(req: Request, res: Response) {
  try {
    const ownerId = Number(req.currentUser?.id);
    const categoryId = Number(req.params.id);

    if (!ownerId || !Number.isInteger(ownerId)) {
      return errorResponse(res, {
        message: "Unauthorized. Please login again.",
        statusCode: 401,
      });
    }

    if (!categoryId || !Number.isInteger(categoryId)) {
      return errorResponse(res, {
        message: "Invalid category ID.",
        statusCode: 400,
      });
    }

    const restaurant = await getRestaurantForMenuCategory(ownerId);

    if (!restaurant) {
      return errorResponse(res, {
        message: "Restaurant not found.",
        statusCode: 404,
      });
    }

    const result = await deleteMenuCategory(restaurant.id, categoryId);

    if (result.count === 0) {
      return errorResponse(res, {
        message: "Category not found.",
        statusCode: 404,
      });
    }

    return successResponse(res, {
      message: "Menu category deleted successfully.",
      statusCode: 200,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Something went wrong while deleting the category.",
      statusCode: 500,
    });
  }
}
