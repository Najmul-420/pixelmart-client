/* Shared API contract types — mirrors pixelmart-server serializers. */

export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "active" | "blocked";
export type ProductStatus = "pending" | "approved" | "rejected" | "archived";
export type ApplicationStatus = "pending" | "approved" | "rejected";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refunded";
export type OrderStatus = "pending" | "completed" | "failed" | "cancelled";
export type DiscountType = "percentage" | "fixed";

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: unknown;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  role: UserRole;
  status: UserStatus;
  phone: string;
  bio: string;
  wishlist: string[];
  isVerifiedSeller: boolean;
  verificationRequested: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  price: number;
  tags: string[];
  fileType: string;
  fileSize?: string;
  thumbnail: string;
  gallery: string[];
  demoUrl?: string;
  whatsIncluded: string[];
  status: ProductStatus;
  rejectionReason?: string | null;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerAvatar?: string | null;
  totalSales: number;
  rating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSeller {
  id: string;
  name: string;
  image: string | null;
  bio: string;
  isVerifiedSeller: boolean;
  memberSince: string;
}

export interface ProductDetail extends Product {
  seller: ProductSeller | null;
}

export interface ProductInput {
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  price: number;
  fileType: string;
  fileSize: string;
  thumbnail: string;
  gallery: string[];
  demoUrl: string;
  whatsIncluded: string[];
  tags: string[];
}

export interface Review {
  id: string;
  productId: string;
  orderId?: string | null;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerAvatar?: string | null;
  productName: string;
  productThumbnail: string;
  sellerId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewMeta {
  total: number;
  averageRating: number;
  distribution: Record<string, number>;
}

export interface FeaturedReview {
  id: string;
  productId: string;
  buyerName: string;
  buyerAvatar?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  productName: string;
  productThumbnail: string;
  productCategory: string;
}

export interface ReviewEligibility {
  productId: string;
  purchased: boolean;
  isOwnProduct: boolean;
  canReview: boolean;
  existingReview: Review | null;
  orderId: string | null;
}

export interface SellerReviewsMeta extends PaginationMeta {
  averageRating: number;
  distribution: Record<string, number>;
  totalSellerReviews: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  thumbnail: string;
  category: string;
  fileType: string;
  price: number;
  quantity: number;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  platformFee: number;
  sellerEarning: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string | null;
  total: number;
  currency: string;
  platformFee: number;
  sellerEarnings: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  stripeSessionId?: string | null;
  transactionId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrdersMeta extends PaginationMeta {
  totals: { orderValue: number; paidValue: number };
}

export interface TransactionsMeta extends PaginationMeta {
  summary: { totalCollected: number; totalFees: number; totalSellerPayouts: number; count: number };
}

export interface SellerSaleRow {
  orderId: string;
  orderNumber: string;
  buyerName: string;
  buyerEmail: string;
  transactionId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  paymentStatus: PaymentStatus;
  productId: string;
  productName: string;
  thumbnail: string;
  category: string;
  fileType: string;
  price: number;
  platformFee: number;
  sellerEarning: number;
}

export interface SellerSalesSummary {
  gross: number;
  fee: number;
  net: number;
  units: number;
  orderCount: number;
  commissionRate: number;
}

export interface SellerApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
  fullName: string;
  phone: string;
  portfolioUrl?: string;
  experience: string;
  skills: string[];
  motivation?: string;
  status: ApplicationStatus;
  rejectionReason?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationsMeta extends PaginationMeta {
  counts: { pending: number; approved: number; rejected: number; total: number };
}

export interface Category {
  id: string;
  kind: "category";
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  kind: "coupon";
  code: string;
  description?: string;
  discountType: DiscountType;
  value: number;
  minPurchase: number;
  maxDiscount?: number | null;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usedCount: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponValidation {
  code: string;
  description?: string;
  discountType: DiscountType;
  value: number;
  discount: number;
  total: number;
}

export interface FeaturedCreator {
  id: string;
  name: string;
  image: string | null;
  bio: string;
  isVerifiedSeller: boolean;
  memberSince: string;
  productCount: number;
  totalSales: number;
  avgRating: number;
}

export interface VerificationRequest {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  bio: string;
  requestedAt: string;
  memberSince: string;
  productCount: number;
  totalSales: number;
  avgRating: number;
}

export interface AiRecommendation extends Product {
  aiReason: string;
  matchScore: number;
}

export interface AiRecommendMeta {
  source: "gemini" | "fallback" | "catalog";
  summary: string;
  query: string;
  notice?: string;
  model?: string;
}

/* ---------------------------------- Analytics ---------------------------------- */

export interface MonthlyPoint {
  month: string;
  label: string;
  [key: string]: string | number;
}

export interface BuyerAnalytics {
  stats: {
    totalOrders: number;
    paidOrders: number;
    totalSpent: number;
    totalSaved: number;
    totalItems: number;
    reviewsWritten: number;
    wishlistCount: number;
  };
  monthlySpending: Array<MonthlyPoint & { spent: number; orders: number }>;
  categoryDistribution: Array<{ category: string; value: number; count: number }>;
  recentOrders: Order[];
  recentDownloads: Array<{
    orderId: string;
    orderNumber: string;
    productId: string;
    name: string;
    thumbnail: string;
    category: string;
    fileType: string;
    price: number;
    paidAt: string;
  }>;
}

export interface SellerAnalytics {
  stats: {
    totalProducts: number;
    pendingProducts: number;
    approvedProducts: number;
    rejectedProducts: number;
    archivedProducts: number;
    unitsSold: number;
    grossRevenue: number;
    platformFee: number;
    netEarnings: number;
    totalOrders: number;
    totalReviews: number;
    avgRating: number;
  };
  productStatus: { total: number; pending: number; approved: number; rejected: number; archived: number };
  monthlySales: Array<MonthlyPoint & { gross: number; net: number; units: number; orders: number }>;
  bestSelling: Array<{
    id: string;
    name: string;
    thumbnail: string;
    category: string;
    units: number;
    gross: number;
    net: number;
  }>;
  recentSales: Array<{
    orderId: string;
    orderNumber: string;
    buyerName: string;
    productId: string;
    productName: string;
    price: number;
    sellerEarning: number;
    paidAt: string;
  }>;
}

export interface AdminAnalytics {
  stats: {
    totalUsers: number;
    buyers: number;
    sellers: number;
    admins: number;
    activeUsers: number;
    blockedUsers: number;
    totalProducts: number;
    pendingProducts: number;
    approvedProducts: number;
    rejectedProducts: number;
    archivedProducts: number;
    totalOrders: number;
    paidOrders: number;
    grossRevenue: number;
    subtotalRevenue: number;
    totalDiscounts: number;
    platformFee: number;
    sellerPayouts: number;
    unitsSold: number;
    totalReviews: number;
    pendingApplications: number;
    totalCoupons: number;
  };
  monthlyRevenue: Array<MonthlyPoint & { revenue: number; fees: number; payouts: number; orders: number }>;
  monthlyRegistrations: Array<MonthlyPoint & { users: number }>;
  categoryDistribution: Array<{ category: string; revenue: number; units: number }>;
  topSellers: Array<{
    sellerId: string;
    name: string;
    email: string;
    image: string | null;
    isVerifiedSeller: boolean;
    revenue: number;
    net: number;
    units: number;
  }>;
}

/* ---------------------------------- Local cart ---------------------------------- */

export interface CartItem {
  id: string;
  name: string;
  price: number;
  thumbnail: string;
  category: string;
  fileType: string;
  sellerName: string;
}

export type SortKey = "recent" | "best_selling" | "rating" | "price_asc" | "price_desc";
