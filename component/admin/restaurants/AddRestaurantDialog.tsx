"use client";

import { createRestaurant } from "@/api/admin/restaurant/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRestaurantStore } from "@/store/admin/restaurantStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

export const restaurantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Restaurant Name is required")
    .max(25, "Restaurant name is too long"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email"),
  phone: z
    .string()
    .trim()
    .min(10, "Phone number must contains at least 10 digit")
    .max(15, "Phone number cannot exceeds 15 digits")
    .regex(/^[0-9]+$/, "Phone must be contains only digits"),
});

type RestaurantFormValue = {
  name: string;
  email: string;
  phone: string;
};

export default function AddRestaurantDialog() {
  const open = useRestaurantStore((state) => state.isAddDialogOpen);

  const setOpen = useRestaurantStore((state) => state.setAddDialogOpen);

  const isAdding = useRestaurantStore((state) => state.isAddingRestaurant);

  const setIsAdding = useRestaurantStore(
    (state) => state.setIsAddingRestaurant,
  );

  const addRestaurant = useRestaurantStore((state) => state.addRestaurant);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RestaurantFormValue>({
    resolver: zodResolver(restaurantSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
    },
  });

  async function onSubmit(data: RestaurantFormValue) {
    try {
      setIsAdding(true);
      const newRestaurant = await createRestaurant(data);

      addRestaurant(newRestaurant);
      toast.success("Restaurant Added Successfully");
      reset();
      setOpen(false);
    } catch {
      toast.error("Failed to add restaurant");
    } finally {
      setIsAdding(false);
    }
  }
  function handleDialogChange(value: boolean) {
    if (!value && isAdding) return;

    setOpen(value);

    if (!value) {
      reset();
    }
  }
  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogTrigger
        render={
          <Button className="w-full sm:w-auto">
            <Plus className="size-4 shrink-0" />
            Add Restaurant
          </Button>
        }
      />
      <DialogContent className="grid-cols-1 max-h-[85vh] w-full overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle>Add New Restaurant</DialogTitle>
          <DialogDescription>
            Enter the restaurant details to add
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 sm:space-y-5"
        >
          <div className="space-y-2">
            <Label htmlFor="restaurant-name">Restaurant Name</Label>
            <Input
              id="restaurant-name"
              placeholder="Enter restaurant name"
              {...register("name")}
              aria-invalid={Boolean(errors.name)}
              className="bg-card"
            />
            {errors.name && (
              <p role="alert" className="text-sm text-red-500">
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="restaurant-email">Email</Label>
              <Input
                id="restaurant-email"
                type="email"
                placeholder="example@gmail.com"
                {...register("email")}
                aria-invalid={Boolean(errors.email)}
                className="bg-card"
              />
              {errors.email && (
                <p role="alert" className="text-sm text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="restaurant-phone">Phone</Label>
              <Input
                id="restaurant-phone"
                type="tel"
                placeholder="Enter phone"
                {...register("phone")}
                aria-invalid={Boolean(errors.phone)}
                className="bg-card"
              />
              {errors.phone && (
                <p role="alert" className="text-sm text-red-500">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              className="w-full sm:w-auto"
              onClick={() => handleDialogChange(false)}
              disabled={isAdding}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              disabled={isAdding}
            >
              {isAdding ? "Adding..." : "Add Restaurants"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
