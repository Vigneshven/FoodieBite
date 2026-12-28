import { RestaurantOwner } from "./types/type";

export function restaurantOwnerSerializer(owner: RestaurantOwner) {
  return {
    id: owner.id,
    username: owner.username,
    email: owner.email,
    role: owner.role,
    onboardingStatus: owner.onboardingStatus,
  };
}
