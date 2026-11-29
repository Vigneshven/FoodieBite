"use client";

import { logout } from "@/api/api";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { LucideIcon } from "lucide-react";
import { LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

export type MobileNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

type MobileNavSheetProps = {
  label: string;
  items: MobileNavItem[];
  showLogout?: boolean;
  triggerClassName?: string;
};

export default function MobileNavSheet({
  label,
  items,
  showLogout = true,
  triggerClassName = "lg:hidden",
}: MobileNavSheetProps) {
  const pathname = usePathname();
  const router = useRouter();

  const activeHref = items
    .filter(
      (item) =>
        pathname === item.href || pathname.startsWith(`${item.href}/`),
    )
    .reduce(
      (longest, item) =>
        item.href.length > longest.length ? item.href : longest,
      "",
    );

  const handleLogOut = async () => {
    try {
      await logout();
      router.push("/");
      toast.success("Logout Successfully");
    } catch (error) {
      console.log(error);
      toast.error("Logout Failed");
    }
  };

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Open ${label}`}
            className={triggerClassName}
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[min(18rem,calc(100vw-2rem))] p-0"
      >
        <SheetHeader className="border-b pr-10">
          <SheetTitle>{label}</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === activeHref;
            return (
              <SheetClose
                key={item.href}
                nativeButton={false}
                render={
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-orange-500 text-white shadow-sm"
                        : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                    }`}
                  />
                }
              >
                <Icon size={19} className="shrink-0" />
                <span className="min-w-0 truncate">{item.title}</span>
              </SheetClose>
            );
          })}
        </nav>
        {showLogout && (
          <div className="border-t p-4">
            <SheetClose
              render={
                <button
                  type="button"
                  onClick={handleLogOut}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
                />
              }
            >
              <LogOut size={19} className="shrink-0" />
              Logout
            </SheetClose>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
