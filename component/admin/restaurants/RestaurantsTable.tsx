"use client";

import {
  MoreHorizontal,
  Eye,
  Pencil,
  Ban,
  Star,
  CheckCircle,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";

import type { RestaurantStatusFilter } from "./RestaurantFilters";
import RestaurantPagination from "./RestaurantPagination";
import {
  Restaurant,
  RestaurantOwnerRequest,
} from "@/api/admin/type/admin/types-api";
import { useRestaurantStore } from "@/store/admin/restaurantStore";
import {
  getRestaurantStats,
  sendRestaurantOwnerInvitation,
  updateRestaurantStatus,
} from "@/api/admin/restaurant/api";
import { toast } from "sonner";
import { useState } from "react";
import { onboardingStatusStyles } from "./utils/restaurantsTableStatusStyles";
import RestaurantReviewDialog from "./RestaurantReviewDialog";

const statusStyles = {
  active: "border-green-200 bg-green-50 text-green-700",
  pending: "border-orange-200 bg-orange-50 text-orange-700",
  suspended: "border-red-200 bg-red-50 text-red-700",
  rejected: "border-red-300 bg-red-100 text-red-900",
};

const cellClassName = "px-3 py-3 sm:px-4 text-xs sm:text-sm";

type RestaurantsTableProps = {
  restaurants: Restaurant[];
  ownerRequests: RestaurantOwnerRequest[];
  onOwnerRequestsChange: (requests: RestaurantOwnerRequest[]) => void;
  onReviewComplete: () => Promise<void>;
  activeStatus: RestaurantStatusFilter;
  loading: boolean;
  totalItems: number;
  onTotalItemsChange: (total: number) => void;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  ownerTotalItems: number;
  ownerCurrentPage: number;
  ownerPageSize: number;
  onOwnerPageChange: (page: number) => void;
  onOwnerPageSizeChange: (size: number) => void;
};

export default function RestaurantsTable({
  restaurants,
  ownerRequests,
  onOwnerRequestsChange,
  onReviewComplete,
  activeStatus,
  loading,
  totalItems,
  onTotalItemsChange,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  ownerTotalItems,
  ownerCurrentPage,
  ownerPageSize,
  onOwnerPageChange,
  onOwnerPageSizeChange,
}: RestaurantsTableProps) {
  const handleAction = (action: string, restaurant: Restaurant) => {
    console.log(`${action}: ${restaurant.name}`);
  };

  const [updateId, setUpdateId] = useState<string | null>(null);
  const [invitingId, setInvitingId] = useState<number | null>(null);
  const setStats = useRestaurantStore((state) => state.setStats);
  const removeRestaurant = useRestaurantStore(
    (state) => state.removeRestaurant,
  );
  const updateRestaurant = useRestaurantStore(
    (state) => state.updateRestaurant,
  );
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<
    number | null
  >(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  async function handleStatusChange(
    id: string,
    newStatus: "active" | "pending" | "suspended",
  ) {
    try {
      setUpdateId(id);
      await updateRestaurantStatus(String(id), newStatus);
      toast.success("Restaurant status updated successfully");
      const Stats = await getRestaurantStats();
      setStats(Stats);
      if (activeStatus !== "All") {
        removeRestaurant(Number(id));
        onTotalItemsChange(Math.max(0, totalItems - 1));
      } else {
        updateRestaurant(Number(id), newStatus);
      }
    } catch {
      toast.error("failed to update restaurant");
    } finally {
      setUpdateId(null);
    }
  }

  async function handleSendInvitation(userId: number) {
    try {
      setInvitingId(userId);

      await sendRestaurantOwnerInvitation(userId);

      onOwnerRequestsChange(
        ownerRequests.map((owner) =>
          owner.id === userId
            ? { ...owner, onboardingStatus: "invited" }
            : owner,
        ),
      );

      toast.success("Invitation sent successfully");
    } catch {
      toast.error("Failed to send invitation");
    } finally {
      setInvitingId(null);
    }
  }

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="border-b p-4 sm:p-6">
        <h2 className="text-base font-semibold sm:text-lg">All Restaurants</h2>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
          View and manage restaurants on your platform.
        </p>
      </div>
      <div className="w-full overflow-x-auto">
        <Table aria-label="All restaurants" className="w-full min-w-160">
          <TableHeader>
            <TableRow>
              <TableHead className={cellClassName}>ID</TableHead>
              <TableHead className={cellClassName}>Restaurant</TableHead>
              <TableHead className={cellClassName}>Cuisine</TableHead>
              <TableHead className={cellClassName}>Rating</TableHead>
              <TableHead className={cellClassName}>Status</TableHead>
              <TableHead className={cellClassName}>Contact</TableHead>
              <TableHead className={cellClassName}>Join Date</TableHead>
              <TableHead className={`${cellClassName} text-right`}>
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className={`${cellClassName} h-32 text-center text-muted-foreground`}
                >
                  Loading restaurants...
                </TableCell>
              </TableRow>
            ) : restaurants.length > 0 ? (
              restaurants.map((restaurant) => (
                <TableRow key={restaurant.id}>
                  <TableCell className={`${cellClassName} font-medium`}>
                    {restaurant.id}
                  </TableCell>
                  <TableCell className={cellClassName}>
                    <div className="font-medium truncate max-w-30 sm:max-w-none">
                      {restaurant.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate max-w-30 sm:max-w-none">
                      {restaurant.name}
                    </div>
                  </TableCell>

                  <TableCell className={cellClassName}>
                    <span className="truncate block max-w-25 sm:max-w-none">
                      {restaurant.cuisine}
                    </span>
                  </TableCell>

                  <TableCell className={cellClassName}>
                    <div className="flex items-center gap-1">
                      <Star className="size-3.5 sm:size-4 shrink-0 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium tabular-nums">
                        {restaurant.rating}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className={cellClassName}>
                    <Badge
                      variant="outline"
                      className={`${statusStyles[restaurant.status]} capitalize text-[10px] sm:text-xs`}
                    >
                      {restaurant.status}
                    </Badge>
                  </TableCell>

                  <TableCell className={cellClassName}>
                    <div className="text-xs sm:text-sm truncate max-w-27.5 sm:max-w-none">
                      {restaurant.contact}
                    </div>
                  </TableCell>

                  <TableCell
                    className={`${cellClassName} text-muted-foreground whitespace-nowrap`}
                  >
                    {restaurant.joinDate}
                  </TableCell>

                  <TableCell className={`${cellClassName} text-right`}>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Actions for ${restaurant.name}`}
                          />
                        }
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="min-w-48">
                        <DropdownMenuItem
                          onClick={() => handleAction("View", restaurant)}
                        >
                          <Eye className="mr-2 size-4 shrink-0" />
                          View Details
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => handleAction("Edit", restaurant)}
                        >
                          <Pencil className="mr-2 size-4 shrink-0" />
                          Edit
                        </DropdownMenuItem>

                        {(restaurant.status === "active" ||
                          restaurant.status === "suspended") && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              disabled={Number(updateId) === restaurant.id}
                              onClick={() =>
                                handleStatusChange(
                                  String(restaurant.id),
                                  restaurant.status === "active"
                                    ? "suspended"
                                    : "active",
                                )
                              }
                            >
                              {restaurant.status === "active" ? (
                                <>
                                  <Ban className="mr-2 size-4 shrink-0" />
                                  Suspend Restaurant
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="mr-2 size-4 shrink-0" />
                                  Activate Restaurant
                                </>
                              )}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className={`${cellClassName} h-32 text-center text-muted-foreground`}
                >
                  No restaurants found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="px-2 sm:px-4 py-2 border-t">
        <RestaurantPagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </div>
      <div className="border-t border-b p-4 sm:p-6 mt-4">
        <h2 className="text-base font-semibold sm:text-lg">
          Restaurant Owner Onboarding
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
          Track restaurant owner invitations and onboarding progress.
        </p>
      </div>
      <div className="w-full overflow-x-auto">
        <Table
          aria-label="Restaurant owner onboarding"
          className="w-full min-w-150"
        >
          <TableHeader>
            <TableRow>
              <TableHead className={cellClassName}>ID</TableHead>
              <TableHead className={cellClassName}>Owner</TableHead>
              <TableHead className={cellClassName}>Email</TableHead>
              <TableHead className={cellClassName}>Onboarding Status</TableHead>
              <TableHead className={cellClassName}>Registered Date</TableHead>
              <TableHead className={`${cellClassName} text-right`}>
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {ownerRequests.length > 0 ? (
              ownerRequests.map((owner) => {
                const status = onboardingStatusStyles[owner.onboardingStatus];

                return (
                  <TableRow key={owner.id}>
                    <TableCell className={`${cellClassName} font-medium`}>
                      {owner.id}
                    </TableCell>

                    <TableCell className={`${cellClassName} font-medium`}>
                      {owner.onboardingStatus === "pending_review" &&
                      owner.restaurant?.id ? (
                        <button
                          type="button"
                          className="text-left text-primary underline hover:text-primary/80 truncate block max-w-30 sm:max-w-none"
                          onClick={() => {
                            setSelectedRestaurantId(owner.restaurant!.id);
                            setReviewDialogOpen(true);
                          }}
                        >
                          {owner.username}
                        </button>
                      ) : (
                        <span className="truncate block max-w-30 sm:max-w-none">
                          {owner.username}
                        </span>
                      )}
                    </TableCell>

                    <TableCell className={cellClassName}>
                      <span className="truncate block max-w-35 sm:max-w-none">
                        {owner.email}
                      </span>
                    </TableCell>

                    <TableCell className={cellClassName}>
                      <Badge
                        variant="outline"
                        className={`${status.className} text-[10px] sm:text-xs`}
                      >
                        {status.label}
                      </Badge>
                    </TableCell>

                    <TableCell
                      className={`${cellClassName} text-muted-foreground whitespace-nowrap`}
                    >
                      {new Date(owner.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className={`${cellClassName} text-right`}>
                      {owner.onboardingStatus === "pending_invitation" && (
                        <Button
                          size="sm"
                          className="whitespace-nowrap h-7 text-xs sm:h-8 sm:text-sm"
                          disabled={invitingId === owner.id}
                          onClick={() => handleSendInvitation(owner.id)}
                        >
                          {invitingId === owner.id
                            ? "Sending..."
                            : "Send Invitation"}
                        </Button>
                      )}

                      {owner.onboardingStatus === "invited" && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] sm:text-xs"
                        >
                          Invitation Sent
                        </Badge>
                      )}

                      {owner.onboardingStatus === "profile_pending" && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] sm:text-xs"
                        >
                          Awaiting Profile
                        </Badge>
                      )}

                      {owner.onboardingStatus === "pending_review" && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] sm:text-xs"
                        >
                          Review Required
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className={`${cellClassName} h-24 text-center text-muted-foreground`}
                >
                  No restaurant owner requests found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <RestaurantReviewDialog
        restaurantId={selectedRestaurantId}
        open={reviewDialogOpen}
        onOpenChange={setReviewDialogOpen}
        onReviewComplete={onReviewComplete}
      />

      <div className="px-2 sm:px-4 py-2 border-t">
        <RestaurantPagination
          currentPage={ownerCurrentPage}
          totalItems={ownerTotalItems}
          pageSize={ownerPageSize}
          onPageChange={onOwnerPageChange}
          onPageSizeChange={onOwnerPageSizeChange}
          itemLabel="owner requests"
        />
      </div>
    </div>
  );
}
