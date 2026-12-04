"use client";

import z from "zod";
import { useEffect, useState } from "react";
import Image from "next/image";
import { MenuItem } from "./MenuItemTable";
import { MenuCategory } from "@/api/restaurantOwner/type/types";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const menuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Dish name at least 3 characters")
    .max(60, "Dish name cannot exceed 60 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description at least 10 characters")
    .max(250, "Description cannot exceed 250 characters"),
  category: z.string().min(1, "Please select a category"),
  price: z
    .string()
    .min(1, "Price is required")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid price")
    .refine((price) => Number(price) > 0, "Price must be greater than zero"),
  foodType: z.enum(["veg", "non_veg"]),
  availability: z.enum(["Available", "Unavailable"]),
});

type MenuItemFormFields = z.infer<typeof menuItemSchema>;

export type MenuItemFormValues = MenuItemFormFields & {
  image: File | null;
};

type MenuItemFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  menuItem?: MenuItem | null;
  categories: MenuCategory[];
  onSubmit: (values: MenuItemFormValues) => Promise<void>;
};

const allowedImageTypes = ["image/jpeg", "image/jpg", "image/png"];
const maxImageSize = 5 * 1024 * 1024;

export default function MenuItemForm({
  open,
  onOpenChange,
  menuItem,
  categories,
  onSubmit,
}: MenuItemFormProps) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MenuItemFormFields>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      price: "",
      foodType: "veg",
      availability: "Available",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: menuItem?.name ?? "",
        description: menuItem?.description ?? "",
        category: menuItem?.categoryId?.toString() ?? "",
        price: menuItem?.price?.toString() ?? "",
        foodType: menuItem?.foodType ?? "veg",
        availability: menuItem?.isAvailable ? "Available" : "Unavailable",
      });

      setImageFile(null);
      setImageError("");

      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
      const existingImage = menuItem?.image ?? "";

      setImagePreview(
        existingImage
          ? existingImage.startsWith("http")
            ? existingImage
            : `${apiUrl.replace(/\/$/, "")}/${existingImage.replace(/^\//, "")}`
          : "",
      );
      console.log("Menu item image:", existingImage);
      console.log("API URL:", apiUrl);
      console.log(
        "Final image URL:",
        existingImage
          ? existingImage.startsWith("http")
            ? existingImage
            : `${apiUrl.replace(/\/$/, "")}/${existingImage.replace(/^\//, "")}`
          : "",
      );
    }
  }, [open, menuItem, reset]);

  useEffect(() => {
    if (!imageFile) {
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [imageFile]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!allowedImageTypes.includes(file.type)) {
      setImageError("Only JPEG, PNG are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > maxImageSize) {
      setImageError("Image size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setImageError("");
    setImageFile(file);
  };

  const handleFormSubmit = async (values: MenuItemFormFields) => {
    if (imageError) {
      return;
    }

    await onSubmit({
      ...values,
      image: imageFile,
    });

    reset();
    setImageFile(null);
    setImagePreview("");
    setImageError("");
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {menuItem ? "Edit Menu Item" : "Add Menu Item"}
          </SheetTitle>

          <SheetDescription>
            {menuItem
              ? "Update the details of your dish."
              : "Add a new dish to your restaurant menu."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-5 px-4 pb-6"
        >
          <div className="space-y-2">
            <Label>Dish Name</Label>
            <Input placeholder="Enter dish name" {...register("name")} />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={4}
              placeholder="Enter description"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <select
              {...register("category")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none"
            >
              <option value="">Select category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            {errors.category && (
              <p className="text-sm text-red-500">{errors.category.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Food Type</Label>
            <select
              {...register("foodType")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none"
            >
              <option value="veg">Veg</option>
              <option value="non_veg">Non-veg</option>
            </select>

            {errors.foodType && (
              <p className="text-sm text-red-500">{errors.foodType.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Price (₹)</Label>
            <Input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter price"
              {...register("price")}
            />
            {errors.price && (
              <p className="text-sm text-red-500">{errors.price.message}</p>
            )}
          </div>

          <div className="space-y-3">
            <Label>Dish Image</Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <p className="text-xs text-muted-foreground">
              JPEG, PNG . Maximum size: 5 MB.
            </p>

            {imageError && <p className="text-sm text-red-500">{imageError}</p>}

            <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg border bg-muted/30">
              {imagePreview ? (
                <Image
                  src={imagePreview}
                  width={400}
                  height={400}
                  alt="Menu item image preview"
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Dish image preview
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Availability</Label>
            <select
              {...register("availability")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none"
            >
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : menuItem
                  ? "Save Changes"
                  : "Create Menu Item"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
