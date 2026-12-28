import {
  addItemToCart,
  getCustomerCarts,
  removeCartItem,
  updateCartItemQuantity,
} from "@/backend/model/customer/cartModel";
import {
  errorResponse,
  successResponse,
} from "@/backend/utils/api/apiResponse";
import type { Request, Response } from "express";

export async function addToCart(req: Request, res: Response) {
  try {
    const customerId = Number(req.id);
    const { menuItemId, quantity } = req.body;

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return errorResponse(res, { statusCode: 401, message: "Unauthorized" });
    }

    if (!Number.isInteger(menuItemId) || menuItemId <= 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid menu item ID",
      });
    }

    if (
      quantity !== undefined &&
      (!Number.isInteger(quantity) || quantity <= 0)
    ) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid quantity",
      });
    }

    const cartItem = await addItemToCart(customerId, menuItemId, quantity ?? 1);

    return successResponse(res, {
      statusCode: 200,
      message: "Item added to cart successfully",
      data: cartItem,
    });
  } catch (error) {
    console.log(error);
    if (error instanceof Error) {
      if (error.message === "Menu item is unavailable") {
        return errorResponse(res, {
          statusCode: 404,
          message: error.message,
        });
      }
      if (error.message === "You can have a maximum of 4 restaurants cart") {
        return errorResponse(res, {
          statusCode: 400,
          message: error.message,
        });
      }
    }
  }
}

export async function getMyCarts(req: Request, res: Response) {
  try {
    const customerId = Number(req.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return errorResponse(res, { statusCode: 401, message: "Unauthorized" });
    }

    const carts = await getCustomerCarts(customerId);

    return successResponse(res, {
      statusCode: 200,
      message: "Carts fetched successfully",
      data: carts,
    });
  } catch (error) {
    console.error("Get customer carts error:", error);
    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to fetch carts",
    });
  }
}

export async function updateCartItem(req: Request, res: Response) {
  try {
    const customerId = Number(req.id);
    const cartItemId = Number(req.params.cartItemId);
    const { quantity } = req.body;

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return errorResponse(res, { statusCode: 401, message: "Unauthorized" });
    }

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid cart item ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid quantity",
      });
    }

    const cartItem = await updateCartItemQuantity(
      customerId,
      cartItemId,
      quantity,
    );

    return successResponse(res, {
      statusCode: 200,
      message: "Cart item quantity updated successfully",
      data: cartItem,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Cart item not found") {
      return errorResponse(res, { statusCode: 404, message: error.message });
    }

    console.error("Update cart item error:", error);
    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to update cart item",
    });
  }
}

export async function deleteCartItem(req: Request, res: Response) {
  try {
    const customerId = Number(req.id);
    const cartItemId = Number(req.params.cartItemId);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return errorResponse(res, { statusCode: 401, message: "Unauthorized" });
    }

    if (!Number.isInteger(cartItemId) || cartItemId <= 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid cart item ID",
      });
    }

    await removeCartItem(customerId, cartItemId);

    return successResponse(res, {
      statusCode: 200,
      message: "Cart item removed successfully",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Cart item not found") {
      return errorResponse(res, { statusCode: 404, message: error.message });
    }

    console.error("Delete cart item error:", error);
    return errorResponse(res, {
      statusCode: 500,
      message: "Unable to remove cart item",
    });
  }
}
