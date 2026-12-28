"use client";

import { getCustomerRestaurants } from "@/api/customer/api";
import { CustomerRestaurant } from "@/api/customer/types/type";
import RestaurantCard from "@/component/customer/restaurant/RestaurantCard";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<CustomerRestaurant[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        setLoading(true);

        const restaurants = await getCustomerRestaurants();
        setRestaurants(restaurants.data);
      } catch {
        toast.error("Unable to fetch restaurants");
      } finally {
        setLoading(false);
      }
    }
    fetchRestaurants();
  }, []);

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const searchValue = search.toLowerCase().trim();

    return (
      restaurant.name.toLowerCase().includes(searchValue) ||
      restaurant.cuisines.toLowerCase().includes(searchValue) ||
      restaurant.city.toLowerCase().includes(searchValue) ||
      restaurant.category.toLowerCase().includes(searchValue)
    );
  });

  const handleViewRestaurant = (id: number) => {
    router.push(`/restaurants/${id}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Explore Restaurants</h1>
        <p className="mt-2 text-sm text-muted-foreground font-bold">
          Discover restaurants and find your faviourites
        </p>
        <div className="relative max-w-md mt-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search restaurants, cuisines, or location..."
            className="pl-9"
          />
        </div>
        {loading && (
          <div className="py-12 text-center text-muted-foreground">
            Loading restaurants...
          </div>
        )}

        {!loading && filteredRestaurants.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground font-bold mt-2">
              {filteredRestaurants.length} restaurants found
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onViewRestaurant={handleViewRestaurant}
                />
              ))}
            </div>
          </div>
        )}

        {!loading && filteredRestaurants.length === 0 && (
          <div className="rounded-xl border border-dashed p-10 text-center">
            <h3 className="text-lg font-semibold">No restaurants found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try searching with a different restaurant name, cuisine, or
              location.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
