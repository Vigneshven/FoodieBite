import { prisma } from "@/backend/lib/prisma";

export async function addItemToCart(
  customerId: number,
  menuItemId: number,
  quantity: number,
) {
  return prisma.$transaction(async (tx) => {
    const menuItem = await tx.menu_items.findFirst({
      where: {
        id: menuItemId,
        isAvailable: true,
        restaurant: {
          is: {
            status: "active",
          },
        },
      },
      select: {
        id: true,
        restaurantId: true,
      },
    });
    if (!menuItem) {
      throw new Error("Menu item is unavailable");
    }
    let cart = await tx.carts.findUnique({
      where: {
        customerId_restaurantId: {
          customerId,
          restaurantId: menuItem.restaurantId,
        },
      },
    });
    if (!cart) {
      const cartCount = await tx.carts.count({
        where: { customerId },
      });
      if (cartCount >= 4) {
        throw new Error("You can have a maximum of 4 restaurants cart");
      }
      cart = await tx.carts.create({
        data: {
          customerId,
          restaurantId: menuItem.restaurantId,
        },
      });
    }
    return tx.cart_items.upsert({
      where: {
        cartId_menuItemId: {
          cartId: cart.id,
          menuItemId,
        },
      },
      create: {
        cartId: cart.id,
        menuItemId,
        quantity,
      },
      update: {
        quantity: {
          increment: quantity,
        },
      },
      include: {
        menuItem: true,
      },
    });
  });
}

export async function getCustomerCarts(customerId: number) {
  return prisma.carts.findMany({
    where: {
      customerId,
    },
    include: {
      restaurant: {
        select: {
          id: true,
          name: true,
          image: true,
          logo: true,
          streetAddress: true,
          landmark: true,
          city: true,
          state: true,
          postalCode: true,
          country: true,
          phone: true,
        },
      },
      items: {
        include: {
          menuItem: {
            select: {
              id: true,
              name: true,
              description: true,
              price: true,
              image: true,
              foodType: true,
              isAvailable: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
    orderBy: {
      updatedAt: "desc",
    },
  });
}

export async function updateCartItemQuantity(
  customerId: number,
  cartItemId: number,
  quantity: number,
) {
  const cartItem = await prisma.cart_items.findFirst({
    where: {
      id: cartItemId,
      cart: {
        customerId,
      },
    },
  });

  if (!cartItem) {
    throw new Error("Cart item not found");
  }

  return prisma.cart_items.update({
    where: {
      id: cartItemId,
    },
    data: {
      quantity,
    },
    include: {
      menuItem: true,
    },
  });
}

export async function removeCartItem(customerId: number, cartItemId: number) {
  return prisma.$transaction(async (tx) => {
    const cartItem = await tx.cart_items.findFirst({
      where: {
        id: cartItemId,
        cart: {
          customerId,
        },
      },
    });

    if (!cartItem) {
      throw new Error("Cart item not found");
    }

    await tx.cart_items.delete({
      where: {
        id: cartItemId,
      },
    });

    const remainingItems = await tx.cart_items.count({
      where: {
        cartId: cartItem.cartId,
      },
    });

    if (remainingItems === 0) {
      await tx.carts.delete({
        where: {
          id: cartItem.cartId,
        },
      });
    }

    return cartItem;
  });
}

export async function clearCustomerCarts(customerId: number) {
  return prisma.carts.deleteMany({
    where: {
      customerId,
    },
  });
}
