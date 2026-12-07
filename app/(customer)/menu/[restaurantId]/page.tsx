"use client";

import {
  getCustomerRestaurantMenu,
  getFilteredCustomerRestaurantMenu,
} from "@/api/customer/api";
import {
  CustomerMenuFilters,
  CustomerMenuItem,
  CustomerRestaurantMenu,
} from "@/api/customer/types/type";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, Utensils } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type FoodFilter = "all" | "veg" | "non-veg";
type MenuSort = "default" | "price_asc" | "price_desc";

export default function RestaurantMenuPage() {
  const router = useRouter();
  const params = useParams<{ restaurantId: string }>();

  const [menu, setMenu] = useState<CustomerRestaurantMenu | null>(null);
  const [categories, setCategories] = useState<
    CustomerRestaurantMenu["menuCategories"]
  >([]);
  const [search, setSearch] = useState("");
  const [foodFilter, setFoodFilter] = useState<FoodFilter>("all");
  const [categoryId, setCategoryId] = useState("all");
  const [sort, setSort] = useState<MenuSort>("default");
  const [loading, setLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);

  const skipInitialFilter = useRef(true);

  useEffect(() => {
    async function fetchMenu() {
      try {
        setLoading(true);
        setMenuLoaded(false);
        skipInitialFilter.current = true;

        const response = await getCustomerRestaurantMenu(
          Number(params.restaurantId),
        );

        setMenu(response.data);
        setCategories(response.data.menuCategories);
        setMenuLoaded(true);
      } catch {
        toast.error("Unable to load restaurant menu");
      } finally {
        setLoading(false);
      }
    }

    fetchMenu();
  }, [params.restaurantId]);

  useEffect(() => {
    if (!menuLoaded) return;

    if (skipInitialFilter.current) {
      skipInitialFilter.current = false;
      return;
    }

    let isCurrent = true;

    const timer = setTimeout(async () => {
      try {
        setIsFiltering(true);

        const filters: CustomerMenuFilters = {
          ...(foodFilter !== "all" && { foodType: foodFilter }),
          ...(categoryId !== "all" && {
            categoryId: Number(categoryId),
          }),
          ...(search.trim() && { search: search.trim() }),
          ...(sort !== "default" && { sort }),
        };

        const response = await getFilteredCustomerRestaurantMenu(
          Number(params.restaurantId),
          filters,
        );

        if (isCurrent) {
          setMenu(response.data);
        }
      } catch {
        if (isCurrent) {
          toast.error("Unable to filter restaurant menu");
        }
      } finally {
        if (isCurrent) {
          setIsFiltering(false);
        }
      }
    }, 300);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [menuLoaded, foodFilter, categoryId, search, sort, params.restaurantId]);

  if (loading) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Loading menu...
      </div>
    );
  }

  if (!menu) {
    return (
      <div className="space-y-4 py-20 text-center">
        <h2 className="text-xl font-semibold">Menu Unavailable</h2>
        <Button onClick={() => router.push("/restaurants")}>
          Browse Restaurants
        </Button>
      </div>
    );
  }

  const renderMenuItem = (item: CustomerMenuItem) => (
    <div
      key={item.id}
      className="flex gap-4 rounded-xl border bg-card p-3 transition hover:shadow-sm"
    >
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
        {item.image ? (
          <Image
            src={`${process.env.NEXT_PUBLIC_API_URL}${item.image}`}
            alt={item.name}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Utensils className="h-8 w-8 text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
        <div>
          <h3 className="font-semibold">{item.name}</h3>

          {item.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-semibold">₹{Number(item.price)}</span>

          <span className="rounded-md bg-muted px-2 py-1 text-xs capitalize">
            {item.foodType.replace("_", "-")}
          </span>
        </div>
      </div>
    </div>
  );

  const hasItems =
    menu.menuCategories.some((category) => category.menuItems.length > 0) ||
    menu.menuItems.length > 0;

  const clearFilters = () => {
    setSearch("");
    setFoodFilter("all");
    setCategoryId("all");
    setSort("default");
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" className="gap-2" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4" />
        Back
      </Button>

      <div className="flex items-center gap-4 rounded-xl border p-4">
        {menu.logo && (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
            <Image
              src={`${process.env.NEXT_PUBLIC_API_URL}${menu.logo}`}
              alt={menu.name}
              fill
              className="object-cover"
            />
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold">{menu.name}</h1>
          <p className="text-sm text-muted-foreground">Restaurant Menu</p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu items..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={foodFilter === "all" ? "default" : "outline"}
            onClick={() => setFoodFilter("all")}
          >
            All
          </Button>

          <Button
            variant={foodFilter === "veg" ? "default" : "outline"}
            onClick={() => setFoodFilter("veg")}
          >
            Veg
          </Button>

          <Button
            variant={foodFilter === "non-veg" ? "default" : "outline"}
            onClick={() => setFoodFilter("non-veg")}
          >
            Non-Veg
          </Button>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="h-10 rounded-md border bg-background px-3 text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as MenuSort)}
            className="h-10 rounded-md border bg-background px-3 text-sm"
          >
            <option value="default">Default sorting</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <Button variant="outline" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>

        {isFiltering && (
          <p className="text-sm text-muted-foreground">Updating menu...</p>
        )}
      </div>

      {!hasItems && (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <h2 className="text-lg font-semibold">No menu items found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try changing your search or filters.
          </p>
        </div>
      )}

      {menu.menuCategories.map((category) => {
        if (category.menuItems.length === 0) return null;

        return (
          <section key={category.id} className="space-y-4">
            <h2 className="text-xl font-semibold">{category.name}</h2>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {category.menuItems.map(renderMenuItem)}
            </div>
          </section>
        );
      })}

      {menu.menuItems.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Other Items</h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {menu.menuItems.map(renderMenuItem)}
          </div>
        </section>
      )}
    </div>
  );
}
