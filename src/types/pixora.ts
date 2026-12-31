export type UserRole = 'user' | 'admin';
export type ThemeMode = 'dark' | 'light';
export type Language = 'en' | 'ta';
export type ColorPalette = 'pine' | 'rose' | 'gold' | 'ocean';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed (SMS Sent)'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type ProductCategory =
  | 'Frames'
  | 'Customised Gifts'
  | 'Resin Arts'
  | 'AI Pencil Art'
  | 'Anniversary'
  | 'Birthday'
  | 'Love'
  | 'Kids'
  | 'Friends'
  | 'Chocolates'
  | 'Couples Combo';

export type WallColorTone =
  | 'Cream / White'
  | 'Dark / Grey'
  | 'Pastel / Yellow'
  | 'White / Blue'
  | 'Any';

export type AppView =
  | 'home'
  | 'shops'
  | 'wall-matcher'
  | 'studio'
  | 'wedding'
  | 'reviews'
  | 'vip'
  | 'profile'
  | 'orders';

export interface AuthSession {
  mobile: string;
  role: UserRole;
  isVip: boolean;
  vipExpiry?: string | null;
  adminSubExpiry?: string | null;
  adminSubPlan?: 'monthly' | 'yearly' | null;
  name?: string;
  adminId?: string;
}

export interface SiteSettings {
  supportPhone: string;
  supportEmail: string;
}

export interface AdminCredentials {
  adminId: string;
  password: string;
}

export interface Shop {
  id: string;
  name: string;
  owner: string;
  phone: string;
  address: string;
  city: string;
  hours: string;
  openHour: number;
  closeHour: number;
  rating: number;
  reviewCount: number;
  categories: ProductCategory[];
  bio: string;
  bannerGradient: string;
  image?: string;
}

export type ArtworkVariant =
  | 'photo'
  | 'matte-black-frame'
  | 'resin-keychain'
  | 'ferrero-bouquet'
  | 'friends-mug'
  | 'kids-superhero'
  | 'neon-lamp';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  shop: string;
  wallColor: WallColorTone;
  description?: string;
  image?: string;
  artworkVariant?: ArtworkVariant;
  dominantHex?: string;
  createdAt?: string;
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  shop: string;
  price: number;
  originalPrice: number;
  vipDiscountApplied: boolean;
  customerMobile: string;
  status: OrderStatus;
  createdAt: string;
  note?: string;
}

export interface Review {
  id: string;
  shop: string;
  mobile: string;
  rating: number;
  comment: string;
  createdAt: string;
  mediaUrl?: string;
  mediaPath?: string | null;
  mediaType?: 'image' | 'video';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'broadcast' | 'order' | 'vip' | 'booking' | 'admin';
  targetMobile?: string | null;
  createdAt: string;
  readBy?: string[];
}

export interface WeddingBooking {
  id: string;
  coupleName: string;
  weddingDate: string;
  venue: string;
  mobile: string;
  packageId: 'basic' | 'premium' | 'royal';
  packageName: string;
  price: number;
  notes: string;
  createdAt: string;
}

export interface SupportQuery {
  id: string;
  mobile: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

// FastAPI Backend Response Contracts
export interface ApiSendOtpResponse {
  message?: string;
  status?: string;
  success?: boolean;
  otp?: string;
  demo_otp?: string;
  detail?: string;
}

export interface ApiVerifyOtpResponse {
  verified?: boolean;
  success?: boolean;
  status?: string;
  message?: string;
  role?: UserRole;
  is_vip?: boolean;
  vip?: boolean;
  vip_expiry?: string | null;
  admin_sub_expiry?: string | null;
  subscription_expiry?: string | null;
  admin_sub_plan?: 'monthly' | 'yearly' | null;
  token?: string;
  user?: {
    mobile?: string;
    role?: UserRole;
    is_vip?: boolean;
    vip_expiry?: string | null;
    admin_sub_expiry?: string | null;
  };
  detail?: string;
  error?: string;
}

export interface ApiSubscriptionResponse {
  status?: string;
  message?: string;
  mobile?: string;
  days?: number;
  expiry?: string;
  admin_sub_expiry?: string;
  subscription_expiry?: string;
  detail?: string;
}

export interface ApiVipResponse {
  status?: string;
  message?: string;
  mobile?: string;
  is_vip?: boolean;
  vip?: boolean;
  expiry?: string;
  vip_expiry?: string;
  detail?: string;
}

export interface ApiProduct {
  id?: string | number;
  name: string;
  category: string;
  price: number;
  shop: string;
  wall_color?: string;
  wallColor?: string;
  description?: string;
  image?: string;
  created_at?: string;
}

export interface ApiOrder {
  id?: string | number;
  mobile?: string;
  customer_mobile?: string;
  customerMobile?: string;
  item_name?: string;
  product_name?: string;
  productName?: string;
  price: number;
  original_price?: number;
  shop: string;
  category?: string;
  status?: string;
  created_at?: string;
  timestamp?: string;
  note?: string;
}

export interface ApiReview {
  id?: string | number;
  shop: string;
  mobile: string;
  stars?: number;
  rating?: number;
  comment: string;
  media_path?: string | null;
  mediaPath?: string | null;
  media_url?: string | null;
  media_type?: 'image' | 'video' | string | null;
  created_at?: string;
  timestamp?: string;
}

export interface ApiNotification {
  id?: string | number;
  title?: string;
  message: string;
  type?: string;
  target_mobile?: string | null;
  created_at?: string;
  timestamp?: string;
}
