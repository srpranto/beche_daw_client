"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type {
  AdminAnalytics,
  AppNotification,
  BuyerAnalytics,
  Category,
  Listing,
  ListingDetail,
  ManagedUser,
  Order,
  Paginated,
  Payment,
  PublicStats,
  Review,
  SellerAnalytics,
  SellerApplication,
} from "@/types/api";

export interface ListingFilters {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string[];
  location?: string;
  sort?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
}

export function buildListingQuery(filters: ListingFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  if (filters.condition && filters.condition.length > 0) params.set("condition", filters.condition.join(","));
  if (filters.location) params.set("location", filters.location);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.featured) params.set("featured", "true");
  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 12));
  return params.toString();
}

export const listListings = (filters: ListingFilters) =>
  api.get<Paginated<Listing>>(`/listings?${buildListingQuery(filters)}`);

export function useListings(filters: ListingFilters) {
  return useQuery({
    queryKey: ["listings", filters],
    queryFn: () => listListings(filters),
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ["listing", id],
    queryFn: () => api.get<ListingDetail>(`/listings/${id}`),
    enabled: Boolean(id),
  });
}

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: () => api.get<Category[]>("/categories") });
}

export function usePublicStats() {
  return useQuery({ queryKey: ["stats-public"], queryFn: () => api.get<PublicStats>("/stats/public") });
}

export function useTestimonials() {
  return useQuery({ queryKey: ["testimonials"], queryFn: () => api.get<Review[]>("/testimonials") });
}

export function useWishlist() {
  return useWishlistEnabled(true);
}

export function useWishlistEnabled(enabled: boolean) {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<Listing[]>("/wishlist"),
    enabled,
  });
}

export function useMyOrders(page = 1, status?: string) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (status) params.set("status", status);
  return useQuery({
    queryKey: ["orders-mine", page, status ?? ""],
    queryFn: () => api.get<Paginated<Order>>(`/orders/mine?${params.toString()}`),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: () => api.get<Order>(`/orders/${id}`),
    enabled: Boolean(id),
  });
}

export function useSellerSales(page = 1, status?: string) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (status) params.set("status", status);
  return useQuery({
    queryKey: ["seller-sales", page, status ?? ""],
    queryFn: () => api.get<Paginated<Order>>(`/seller/sales?${params.toString()}`),
  });
}

export function useSellerListings(page = 1, opts?: { q?: string; status?: string }) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (opts?.q) params.set("q", opts.q);
  if (opts?.status) params.set("status", opts.status);
  return useQuery({
    queryKey: ["seller-listings", page, opts?.q ?? "", opts?.status ?? ""],
    queryFn: () => api.get<Paginated<Listing>>(`/seller/listings?${params.toString()}`),
  });
}

export function useMyPayments(side: "buyer" | "seller" = "buyer") {
  return useQuery({
    queryKey: ["payments-mine", side],
    queryFn: () => api.get<Payment[]>(side === "seller" ? "/payments/mine?side=seller" : "/payments/mine"),
  });
}

export function useMyReviews() {
  return useQuery({ queryKey: ["reviews-mine"], queryFn: () => api.get<Review[]>("/reviews/mine") });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get<{ items: AppNotification[]; unreadCount: number }>("/notifications"),
    refetchInterval: 30_000,
  });
}

export function useMyApplication() {
  return useQuery({
    queryKey: ["seller-application-me"],
    queryFn: () => api.get<SellerApplication | null>("/seller-applications/me"),
  });
}

export function useBuyerAnalytics() {
  return useQuery({ queryKey: ["analytics-user"], queryFn: () => api.get<BuyerAnalytics>("/user/analytics") });
}

export function useSellerAnalytics() {
  return useQuery({ queryKey: ["analytics-seller"], queryFn: () => api.get<SellerAnalytics>("/seller/analytics") });
}

export function useAdminAnalytics() {
  return useQuery({ queryKey: ["analytics-admin"], queryFn: () => api.get<AdminAnalytics>("/admin/analytics") });
}

export function useAdminUsers(page = 1, opts?: { q?: string; role?: string }) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (opts?.q) params.set("q", opts.q);
  if (opts?.role) params.set("role", opts.role);
  return useQuery({
    queryKey: ["admin-users", page, opts?.q ?? "", opts?.role ?? ""],
    queryFn: () => api.get<Paginated<ManagedUser>>(`/admin/users?${params.toString()}`),
  });
}

export function useAdminSellers(page = 1, sellerStatus?: string) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (sellerStatus) params.set("sellerStatus", sellerStatus);
  return useQuery({
    queryKey: ["admin-sellers", page, sellerStatus ?? ""],
    queryFn: () => api.get<Paginated<ManagedUser>>(`/admin/sellers?${params.toString()}`),
  });
}

export function useAdminApplications(status?: string) {
  const qs = status ? `?status=${status}` : "";
  return useQuery({
    queryKey: ["admin-applications", status ?? ""],
    queryFn: () => api.get<SellerApplication[]>(`/admin/applications${qs}`),
  });
}

export function useAdminListings(page = 1, opts?: { q?: string; status?: string; categoryId?: string; sort?: string }) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (opts?.q) params.set("q", opts.q);
  if (opts?.status) params.set("status", opts.status);
  if (opts?.categoryId) params.set("categoryId", opts.categoryId);
  if (opts?.sort) params.set("sort", opts.sort);
  return useQuery({
    queryKey: ["admin-listings", page, opts?.q ?? "", opts?.status ?? "", opts?.categoryId ?? "", opts?.sort ?? ""],
    queryFn: () => api.get<Paginated<Listing>>(`/admin/listings?${params.toString()}`),
  });
}

export function useAdminCategories() {
  return useQuery({ queryKey: ["admin-categories"], queryFn: () => api.get<Category[]>("/admin/categories") });
}

export function useAdminOrders(page = 1, opts?: { q?: string; status?: string; paymentStatus?: string; refundRequested?: boolean; from?: string; to?: string }) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (opts?.q) params.set("q", opts.q);
  if (opts?.status) params.set("status", opts.status);
  if (opts?.paymentStatus) params.set("paymentStatus", opts.paymentStatus);
  if (opts?.from) params.set("from", opts.from);
  if (opts?.to) params.set("to", opts.to);
  if (opts?.refundRequested) params.set("refundRequested", "true");
  return useQuery({
    queryKey: [
      "admin-orders",
      page,
      opts?.q ?? "",
      opts?.status ?? "",
      opts?.paymentStatus ?? "",
      opts?.from ?? "",
      opts?.to ?? "",
      Boolean(opts?.refundRequested),
    ],
    queryFn: () => api.get<Paginated<Order>>(`/admin/orders?${params.toString()}`),
  });
}

export function useAdminTransactions(page = 1, opts?: { status?: string }) {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (opts?.status) params.set("status", opts.status);
  return useQuery({
    queryKey: ["admin-transactions", page, opts?.status ?? ""],
    queryFn: () =>
      api.get<
        Paginated<Payment & { buyer: { name: string; email: string } | null; seller: { name: string; email: string } | null }> & {
          revenue: number;
        }
      >(`/admin/transactions?${params.toString()}`),
  });
}

export function useAdminReviews(page = 1) {
  return useQuery({
    queryKey: ["admin-reviews", page],
    queryFn: () =>
      api.get<Paginated<Review & { reviewer: { name?: string; email?: string; image?: string | null } | null; listingTitle?: string | null }>>(
        `/admin/reviews?page=${page}&limit=20`,
      ),
  });
}
