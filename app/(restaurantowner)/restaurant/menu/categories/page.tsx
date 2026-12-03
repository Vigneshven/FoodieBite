"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  createMyMenuCategory,
  deleteMyMenuCategory,
  getMyMenuCategories,
  updateMyMenuCategory,
} from "@/api/restaurantOwner/api";

import { MenuCategory } from "@/api/restaurantOwner/type/types";

import CategoryDeleteDialog from "@/component/restaurant/menu/categories/CategoryDeleteDialog";
import CategoryFilters from "@/component/restaurant/menu/categories/CategoryFilters";
import CategoryForm from "@/component/restaurant/menu/categories/CategoryForm";
import CategoryStats from "@/component/restaurant/menu/categories/CategoryStats";
import CategoryTable from "@/component/restaurant/menu/categories/CategoryTable";

import type { CategoryFormValues } from "@/component/restaurant/menu/categories/CategoryForm";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | null>(
    null,
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<MenuCategory | null>(
    null,
  );

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getMyMenuCategories();
      setCategories(data);
    } catch (error) {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      category.name.toLowerCase().includes(search.toLowerCase().trim()),
    );
  }, [categories, search]);

  const categoriesWithDishes = categories.filter(
    (category) => (category._count?.menuItems ?? 0) > 0,
  ).length;

  const emptyCategories = categories.length - categoriesWithDishes;

  const handleSaveCategory = async (values: CategoryFormValues) => {
    try {
      if (selectedCategory) {
        await updateMyMenuCategory(selectedCategory.id, values);
        toast.success("Category updated successfully");
      } else {
        await createMyMenuCategory(values);
        toast.success("Category created successfully");
      }

      setSelectedCategory(null);
      await fetchCategories();
    } catch (error) {
      toast.error("Unable to save category");
      throw error;
    }
  };

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setOpenForm(true);
  };

  const handleEdit = (category: MenuCategory) => {
    setSelectedCategory(category);
    setOpenForm(true);
  };

  const handleDeleteClick = (category: MenuCategory) => {
    setCategoryToDelete(category);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      await deleteMyMenuCategory(categoryToDelete.id);

      toast.success("Category deleted successfully");

      setCategoryToDelete(null);
      await fetchCategories();
    } catch (error) {
      toast.error("Unable to delete category");
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Menu Categories</h1>
        <p className="text-muted-foreground">
          Manage your restaurant menu categories.
        </p>
      </div>

      <CategoryStats
        totalCategories={categories.length}
        categoriesWithDishes={categoriesWithDishes}
        emptyCategories={emptyCategories}
      />

      <CategoryFilters
        search={search}
        setSearch={setSearch}
        onAddCategory={handleAddCategory}
      />

      {loading ? (
        <div className="py-12 text-center text-muted-foreground">
          Loading categories...
        </div>
      ) : (
        <CategoryTable
          categories={filteredCategories}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      <CategoryForm
        open={openForm}
        onOpenChange={setOpenForm}
        category={selectedCategory}
        onSubmit={handleSaveCategory}
      />

      <CategoryDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        categoryName={categoryToDelete?.name ?? ""}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
