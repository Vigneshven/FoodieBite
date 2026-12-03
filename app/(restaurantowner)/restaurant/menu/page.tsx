"use client";

import {
  createMyMenuItem,
  deleteMyMenuItem,
  getMyMenuItems,
  updateMyMenuItem,
} from "@/api/restaurantOwner/api";

import {
  CreateMenuItemData,
  UpdateMenuItemData,
} from "@/api/restaurantOwner/type/types";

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

  const categories = ["Starters", "Main Course", "Desserts", "Beverages"];

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const data = await getMyMenuItems();
      setMenuItems(data);
    } catch {
      toast.error("Failed to fetch menu items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchMenuItems();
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
    const isAvailable = values.availability === "Available";

    if (selectedMenuItem) {
      const updateData: UpdateMenuItemData = {
        name: values.name,
        description: values.description,
        categoryId: values.category ? Number(values.category) : null,
        price: Number(values.price),
        image: values.image || "",
        foodType: values.foodType,
        isAvailable,
      };

      const updatedItem = await updateMyMenuItem(
        selectedMenuItem.id,
        updateData,
      );

      setMenuItems((prev) =>
        prev.map((item) => (item.id === updatedItem.id ? updatedItem : item)),
      );
    } else {
      const createData: CreateMenuItemData = {
        name: values.name,
        description: values.description,
        categoryId: values.category ? Number(values.category) : null,
        price: Number(values.price),
        foodType: values.foodType,
        isAvailable,
        ...(values.image ? { image: values.image } : {}),
      };

      const newItem = await createMyMenuItem(createData);

      setMenuItems((prev) => [newItem, ...prev]);
    }

    setSelectedMenuItem(null);
  };

  const handleConfirmDelete = async () => {
    if (!menuItemToDelete) return;

    await deleteMyMenuItem(menuItemToDelete.id);

    setMenuItems((prev) =>
      prev.filter((item) => item.id !== menuItemToDelete.id),
    );

    setMenuItemToDelete(null);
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
        categories={categories}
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
