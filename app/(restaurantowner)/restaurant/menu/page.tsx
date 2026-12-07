"use client";

import {
  createMyMenuItem,
  deleteMyMenuItem,
  getMyMenuCategories,
  getMyMenuItems,
  updateMyMenuItem,
} from "@/api/restaurantOwner/api";

import { MenuCategory } from "@/api/restaurantOwner/type/types";

import MenuItemDeleteDialog from "@/component/restaurant/menu/items/MenuItemDeleteDialog";
import MenuItemFilters from "@/component/restaurant/menu/items/MenuItemFilters";
import MenuItemForm, {
  MenuItemFormValues,
} from "@/component/restaurant/menu/items/MenuItemForm";
import MenuItemStats from "@/component/restaurant/menu/items/MenuItemStats";
import MenuItemTable, {
  MenuItem,
} from "@/component/restaurant/menu/items/MenuItemTable";

import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function MenuItemsPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState("All");

  const [loading, setLoading] = useState(true);

  const [openForm, setOpenForm] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(
    null,
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [menuItemToDelete, setMenuItemToDelete] = useState<MenuItem | null>(
    null,
  );

  const fetchMenuData = async () => {
    try {
      setLoading(true);

      const [menuItemsData, categoriesData] = await Promise.all([
        getMyMenuItems(),
        getMyMenuCategories(),
      ]);

      setMenuItems(menuItemsData);
      setCategories(categoriesData);
    } catch {
      toast.error("Failed to fetch menu data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchMenuData();
  }, []);

  const filteredMenuItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.description ?? "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category?.name === category;

    const matchesAvailability =
      availability === "All" ||
      (availability === "Available" && item.isAvailable) ||
      (availability === "Unavailable" && !item.isAvailable);

    return matchesSearch && matchesCategory && matchesAvailability;
  });
  const handleEdit = (item: MenuItem) => {
    setSelectedMenuItem(item);
    setOpenForm(true);
  };

  const handleAddMenuItem = () => {
    setSelectedMenuItem(null);
    setOpenForm(true);
  };
  const handleDeleteClick = (item: MenuItem) => {
    setMenuItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleSaveMenuItem = async (values: MenuItemFormValues) => {
    try {
      const formData = new FormData();

      formData.append("name", values.name);
      formData.append("description", values.description);
      formData.append("categoryId", values.category ? values.category : "null");
      formData.append("price", values.price);
      formData.append("foodType", values.foodType);
      formData.append(
        "isAvailable",
        String(values.availability === "Available"),
      );

      if (values.image) {
        formData.append("image", values.image);
      }

      if (selectedMenuItem) {
        const updatedItem = await updateMyMenuItem(
          selectedMenuItem.id,
          formData,
        );

        setMenuItems((prev) =>
          prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
        );

        toast.success("Menu item updated successfully");
      } else {
        const newItem = await createMyMenuItem(formData);

        setMenuItems((prev) => [newItem, ...prev]);

        toast.success("Menu item created successfully");
      }

      setSelectedMenuItem(null);
    } catch {
      toast.error("Unable to save menu item");
    }
  };

  const handleConfirmDelete = async () => {
    if (!menuItemToDelete) return;

    try {
      await deleteMyMenuItem(menuItemToDelete.id);

      setMenuItems((prev) =>
        prev.filter((item) => item.id !== menuItemToDelete.id),
      );

      setMenuItemToDelete(null);
      toast.success("Menu item deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete menu item",
      );
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Menu Items</h1>
        <p className="text-sm text-muted-foreground">
          Manage your restaurant dishes and availability.
        </p>
      </div>

      <MenuItemStats menuItems={menuItems} />

      <MenuItemFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        availability={availability}
        onAvailabilityChange={setAvailability}
        categories={categories.map((item) => item.name)}
        onAddMenuItem={handleAddMenuItem}
      />

      {loading ? (
        <div className="rounded-xl border py-12 text-center text-muted-foreground">
          Loading menu items...
        </div>
      ) : (
        <MenuItemTable
          menuItems={filteredMenuItems}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      <MenuItemForm
        open={openForm}
        onOpenChange={setOpenForm}
        menuItem={selectedMenuItem}
        categories={categories}
        onSubmit={handleSaveMenuItem}
      />

      <MenuItemDeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        menuItemName={menuItemToDelete?.name ?? ""}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
