"use client";

import z from "zod";
import { Category } from "./CategoryTable";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Category name at least 3 characters")
    .max(50, "Category name cannot exceed 50 characters"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

type CategoryFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
  onSubmit: (values: CategoryFormValues) => void;
};

export default function CategoryForm({
  open,
  onOpenChange,
  category,
  onSubmit,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    reset({
      name: category?.name ?? "",
    });
  }, [category, reset, open]);

  const handleFormSubmit = async (values: CategoryFormValues) => {
    try {
      await onSubmit(values);
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Unable to submit form");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {category ? "Edit Category" : "Add New Category"}
          </SheetTitle>
          <SheetDescription>
            {category
              ? "Update your category information."
              : "Create a new menu category."}
          </SheetDescription>
        </SheetHeader>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-5 px-4 pb-6"
        >
          <div className="space-y-2">
            <Label>Category Name</Label>
            <Input placeholder="category name" {...register("name")} />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>
          <div>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {category ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
