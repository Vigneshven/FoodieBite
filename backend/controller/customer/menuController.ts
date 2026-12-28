import { getCustomerRestaurantMenu } from "@/backend/model/customer/menuModel";
import {
  errorResponse,
  successResponse,
} from "@/backend/utils/api/apiResponse";
import type { Request, Response } from "express";

export async function getRestaurantMenu(req: Request, res: Response) {
  try {
    const restaurantId = Number(req.params.restaurantId);

    if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid restaurant ID",
      });
    }
    const { foodType, categoryId, search, sort } = req.query;

    if (
      foodType !== undefined &&
      foodType !== "veg" &&
      foodType !== "non-veg"
    ) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid food type",
      });
    }

    let parsedCategoryId: number | undefined;

    if (categoryId !== undefined) {
      parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        return errorResponse(res, {
          statusCode: 400,
          message: "Invalid category ID",
        });
      }
    }

    if (search !== undefined && typeof search !== "string") {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid search value",
      });
    }

    if (sort !== undefined && sort !== "price_asc" && sort !== "price_desc") {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid sort option",
      });
    }

    const menu = await getCustomerRestaurantMenu(restaurantId, {
      ...(foodType && { foodType }),
      ...(parsedCategoryId !== undefined && {
        categoryId: parsedCategoryId,
      }),
      ...(typeof search === "string" &&
        search.trim() && { search: search.trim() }),
      ...(sort && { sort }),
    });
    if (!menu) {
      return errorResponse(res, {
        statusCode: 404,
        message: "Restaurant menu not found",
      });
    }
    return successResponse(res, {
      statusCode: 200,
      message: "Restaurant menu fetched successfully",
      data: menu,
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      statusCode: 500,
      message: "Failed to fetch the restaurant menu",
    });
  }
}
