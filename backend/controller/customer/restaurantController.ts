import {
  getCustomerRestaurantById,
  getCustomerRestaurants,
} from "@/backend/model/customer/restaurantModel";
import {
  errorResponse,
  successResponse,
} from "@/backend/utils/api/apiResponse";
import type { Request, Response } from "express";

export async function getRestaurants(req: Request, res: Response) {
  try {
    const restaurants = await getCustomerRestaurants();

    return successResponse(res, {
      statusCode: 200,
      message: "Restaurants fetched successfully",
      data: restaurants,
    });
  } catch (error) {
    console.log(error);
    return errorResponse(res, {
      statusCode: 500,
      message: "Failed to fetch restaurants",
    });
  }
}

export async function getRestaurantById(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid restaurant ID",
      });
    }

    const restaurant = await getCustomerRestaurantById(id);

    if (!restaurant) {
      return errorResponse(res, {
        statusCode: 404,
        message: "Restaurant not found",
      });
    }

    return successResponse(res, {
      statusCode: 200,
      message: "Restaurant fetched successfully",
      data: restaurant,
    });
  } catch (error) {
    console.error("Get customer restaurant error:", error);

    return errorResponse(res, {
      statusCode: 500,
      message: "Failed to fetch restaurant",
    });
  }
}
