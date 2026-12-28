"use client";

import { getCustomerRestaurantsById } from "@/api/customer/api";
import { CustomerRestaurant } from "@/api/customer/types/type";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Star, Utensils } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function RestaurantPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [restaurant, setRestaurant] = useState<CustomerRestaurant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRestaurant() {
      try {
        setLoading(true);

        const res = await getCustomerRestaurantsById(Number(params.id));
        setRestaurant(res.data);
      } catch {
        toast.error("Restaurant not found");
      } finally {
        setLoading(false);
      }
    }
    fetchRestaurant();
  }, [params.id]);

  if (loading) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Loading restaurant details...
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="space-y-4 py-20 text-center">
        <h2 className="text-xl font-semibold">Restaurant not found</h2>
        <Button onClick={() => router.push("/restaurants")}>
          Browse Restaurants
        </Button>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <Button variant="ghost" className="gap-2" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>
      <div className="relative h-64 overflow-hidden rounded-2xl bg-muted md:h-96">
        {restaurant?.image ? (
          <Image
            src={`${process.env.NEXT_PUBLIC_API_URL}${restaurant.image}`}
            alt={restaurant.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Utensils className="h-16 w-16 text-muted-foreground" />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {restaurant?.logo && (
              <div className="relative h-16 w-16 overflow-hidden rounded-xl border">
                <Image
                  src={`${process.env.NEXT_PUBLIC_API_URL}${restaurant.logo}`}
                  alt={`${restaurant.name} logo`}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">
                {restaurant?.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                {restaurant?.cuisines}
              </p>
            </div>
          </div>
          <p className="max-w-2xl text-muted-foreground">
            {restaurant?.description}
          </p>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              {restaurant?.streetAddress}, {restaurant?.city},{" "}
              {restaurant?.state}
            </span>

            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 text-yellow-500" />
              {(restaurant?.rating ?? 0 > 0)
                ? restaurant?.rating
                : "New restaurant"}
            </span>

            <span className="rounded-md bg-muted px-2 py-1 capitalize">
              {restaurant?.category}
            </span>
          </div>
        </div>
        <Button onClick={() => router.push(`/menu/${restaurant?.id}`)}>
          Explore Menu
        </Button>
      </div>
      <div className="space-y-4 rounded-xl border p-5">
        <h2 className="text-lg font-semibold">Opening Hours</h2>

        <div className="space-y-3">
          {restaurant?.openingHours.map((hours) => (
            <div
              key={hours.day}
              className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
            >
              <span className="font-medium">{hours.day}</span>

              <span className="text-sm text-muted-foreground">
                {hours.isClosed
                  ? "Closed"
                  : hours.is24Hours
                    ? "Open 24 hours"
                    : `${hours.openTime} - ${hours.closeTime}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
