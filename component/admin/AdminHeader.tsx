"use client";

import {
  connectNotificationStream,
  getNotification,
} from "@/api/notification/api";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, ChevronDown, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import NotificationDropDown from "../NotificationDropdown";
import MobileNavSheet from "../MobileNavSheet";
import { adminNavigation } from "./AdminSidebar";

export default function AdminHeader() {
  const [unreadCount, setUnreadCount] = useState(0);
  useEffect(() => {
    let isMouted = true;

    async function fetchNotification() {
      try {
        const result = await getNotification();

        if (isMouted) {
          setUnreadCount(result.data.unreadCount);
        }
      } catch {
        toast.error("Failed to fetch notification");
      }
    }
    fetchNotification();
    return () => {
      isMouted = false;
    };
  }, []);

  useEffect(() => {
    const eventSource = connectNotificationStream(() => {
      setUnreadCount((previousCount) => previousCount + 1);
    });

    return () => {
      eventSource.close();
    };
  }, []);
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b bg-white px-3 sm:h-20 sm:gap-3 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <MobileNavSheet
          label="Admin Menu"
          items={adminNavigation}
          triggerClassName="size-10 sm:size-8 lg:hidden"
        />
        <div className="min-w-0">
          <h1 className="text-sm leading-tight font-bold text-gray-900 sm:text-lg">
            Admin DashBoard
          </h1>
          <p className="truncate text-xs text-gray-500">
            Manage your food delivery business
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-lg border bg-gray-50 px-3 py-2 md:flex">
          <Search size={17} className="text-gray-400" />
          <input
            type="search"
            placeholder="Search"
            className="w-32 bg-transparent text-sm outline-none lg:w-40"
          />
        </div>

        <NotificationDropDown />

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="flex shrink-0 items-center gap-2 rounded-lg p-1.5 hover:bg-gray-100"
              />
            }
          >
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-orange-100 font-semibold text-orange-500">
                AD
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold">Admin</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <ChevronDown size={16} className="hidden sm:block" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem className="text-red-500">
                Logout
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
