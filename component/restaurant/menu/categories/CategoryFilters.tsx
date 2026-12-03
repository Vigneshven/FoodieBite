import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, X } from "lucide-react";

type CategoryFiltersProps = {
  search: string;
  setSearch: (value: string) => void;
  onAddCategory: () => void;
};

export default function CategoryFilters({
  search,
  setSearch,
  onAddCategory,
}: CategoryFiltersProps) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
          {search && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 size-8 -translate-y-1/2"
              onClick={() => setSearch("")}
            >
              <X className="size-4" />
            </Button>
          )}
        </div>

        <Button onClick={onAddCategory} className="gap-2">
          <Plus className="size-4" />
          Add Category
        </Button>
      </div>
    </div>
  );
}
