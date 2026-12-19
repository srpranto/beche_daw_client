import type { Condition } from "@/lib/constants";

export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected" | null;
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount: number;
  createdAt: string;
}

export interface SellerRef {
  name: string;
  image: string | null;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: Condition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  rejectionReason: string | null;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  seller?: SellerRef | null;
  category?: { id: string; name: string; slug: string } | { name: string; slug: string } | null;
}

export interface ListingDetail extends Listing {
  seller: {
    id: string;
    name: string;
    image: string | null;
    location: string;
    memberSince: string;
    avgRating: number | null;
    reviewCount: number;
  } | null;
  category: { id: string; name: string; slug: string } | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { name?: string; image?: string | null } | null;
  listingId?: string;
  orderId?: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  listingSnapshot: { title: string; image: string; price: number; condition: Condition };
  statusHistory: { status: string; at: string; by: string }[];
  refundRequest: { reason: string; at: string; by: string } | null;
  hasReview?: boolean;
  buyer?: { id: string; name: string; email: string; image: string | null; phone?: string | null } | { name: string; email: string } | null;
  seller?: { id: string; name: string; email: string; image: string | null } | { name: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: string;
  stripeSessionId: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface SellerApplication {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  applicant?: { id: string; name: string; email: string; image: string | null; phone: string | null } | null;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  phone: string | null;
  address: string | null;
  role: Role;
  sellerStatus: SellerStatus;
  businessName: string | null;
  businessDescription: string | null;
  isBanned: boolean;
  wishlistCount: number;
  createdAt: string;
}

export interface PublicStats {
  totalUsers: number;
  totalSellers: number;
  totalListings: number;
  totalOrders: number;
}

export interface MonthCount { month: string; count: number }
export interface MonthRevenue { month: string; revenue: number }

export interface AdminAnalytics {
  totalUsers: number;
  totalSellers: number;
  pendingSellers: number;
  totalListings: number;
  listingsByStatus: Record<string, number>;
  totalOrders: number;
  totalRevenue: number;
  monthlyOrders: MonthCount[];
  monthlyListings: MonthCount[];
  monthlyRevenue: MonthRevenue[];
  popularCategories: { categoryId: string; count: number; name: string | null; slug: string | null; image: string | null }[];
  applicationsByStatus: Record<string, number>;
  approvalTrend: { month: string; status: string; count: number }[];
}

export interface SellerAnalytics {
  totalListings: number;
  listingsByStatus: Record<string, number>;
  ordersReceived: number;
  salesRevenue: number;
  pendingShipments: number;
  monthlyRevenue: MonthRevenue[];
  recentOrders: { id: string; title: string; amount: number; status: string; paymentStatus: string; createdAt: string; buyer: { name: string; email: string } | null }[];
  trust: { avgRating: number | null; reviewCount: number };
}

export interface BuyerAnalytics {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  monthlySpending: MonthRevenue[];
  recentOrders: { id: string; title: string; image: string; amount: number; status: string; paymentStatus: string; createdAt: string }[];
  recentReviews: { id: string; rating: number; comment: string; listingId: string; createdAt: string }[];
}

export interface SafeListing {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  image: string;
  category: string | null;
  url: string;
}
