import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import { MenuItem as menuItem } from "@/api/restaurantOwner/type/types";

export type MenuItem = menuItem;

type MenuItemTableProps = {
  menuItems: MenuItem[];
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
};

export default function MenuItemTable({
  menuItems,
  onEdit,
  onDelete,
}: MenuItemTableProps) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Menu Item</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Food Type</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Availability</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {menuItems.length > 0 ? (
            menuItems.map((item) => {
              const imageUrl = item.image
                ? item.image.startsWith("http")
                  ? item.image
                  : `${apiUrl.replace(/\/$/, "")}/${item.image.replace(/^\//, "")}`
                : "";
              return (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {imageUrl && (
                          <Image
                            src={imageUrl}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        )}
                      </div>

                      <div className="space-y-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="max-w-55 text-xs text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.category?.name}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        item.foodType === "veg"
                          ? "border-green-600 text-green-600"
                          : "border-red-600 text-red-600"
                      }
                    >
                      {item.foodType === "veg" ? "Veg" : "Non-veg"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">₹{item.price}</TableCell>
                  <TableCell>
                    <Badge variant={item.isAvailable ? "default" : "secondary"}>
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(item)}
                      >
                        <Pencil className="size-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(item)}
                      >
                        <Trash2 className="size-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-32 text-center text-muted-foreground"
              >
                No menu items found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
