import Image from "next/image";
import { MapPin, Star, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CustomerRestaurant } from "@/api/customer/types/type";

type RestaurantCardProps = {
  restaurant: CustomerRestaurant;
  onViewRestaurant: (id: number) => void;
};

export default function RestaurantCard({
  restaurant,
  onViewRestaurant,
}: RestaurantCardProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card transition hover:shadow-md">
      <div className="relative h-48 w-full bg-muted">
        {restaurant.image ? (
          <Image
            src={`${process.env.NEXT_PUBLIC_API_URL}${restaurant.image}`}
            alt={restaurant.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Utensils className="h-10 w-10 text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h3 className="text-lg font-semibold">{restaurant.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {restaurant.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Utensils className="h-4 w-4" />
            {restaurant.cuisines}
          </span>

          <span className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {restaurant.city}
          </span>

          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500" />
            {restaurant.rating > 0 ? restaurant.rating : "New"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium capitalize">
            {restaurant.category}
          </span>

          <Button
            onClick={() => onViewRestaurant(restaurant.id)}
            className="rounded-lg"
          >
            View Restaurant
          </Button>
        </div>
      </div>
    </div>
  );
}
