import { SEED_PRODUCTS, SEED_SHOPS } from '../data/seed';
import {
  ApiNotification,
  ApiOrder,
  ApiProduct,
  ApiReview,
  ApiSendOtpResponse,
  ApiSubscriptionResponse,
  ApiVerifyOtpResponse,
  ApiVipResponse,
  AppNotification,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  Review,
  Shop,
  SupportQuery,
  UserRole,
  WallColorTone,
  WeddingBooking,
} from '../types/pixora';

// Live FastAPI Backend Base URL (override with VITE_API_URL in .env)
export const API_BASE_URL: string = (
  (import.meta.env?.VITE_API_URL as string | undefined) ||
  'https://pixora-backend.onrender.com'
).replace(/\/$/, '');

const REQUEST_TIMEOUT_MS = 45000;

// UI-only client preferences & non-backend auxiliary records
const UI_KEYS = {
  bookings: 'pixora_wedding_bookings_v1',
  support: 'pixora_support_queries_v1',
  recentWatch: 'pixora_recent_watch_v1',
  readNotifications: 'pixora_read_notifs_v1',
} as const;

export class ApiError extends Error {
  status?: number;
  isTimeout: boolean;

  constructor(message: string, status?: number, isTimeout = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isTimeout = isTimeout;
  }
}

function readUiStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeUiStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const isFormData = init.body instanceof FormData;
  const headers: Record<string, string> = {};

  if (!isFormData && init.body) {
    headers['Content-Type'] = 'application/json';
  }
  if (init.headers) {
    Object.assign(headers, init.headers as Record<string, string>);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      mode: 'cors',
      headers,
      signal: controller.signal,
    });

    const text = await response.text();
    let payload: unknown = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { message: text };
      }
    }

    if (!response.ok) {
      const errObj = (payload && typeof payload === 'object' ? payload : {}) as {
        detail?: string | Array<{ msg?: string }>;
        message?: string;
        error?: string;
      };
      let message = `Request failed (${response.status})`;
      if (typeof errObj.detail === 'string') {
        message = errObj.detail;
      } else if (Array.isArray(errObj.detail) && errObj.detail[0]?.msg) {
        message = errObj.detail[0].msg;
      } else if (typeof errObj.message === 'string') {
        message = errObj.message;
      } else if (typeof errObj.error === 'string') {
        message = errObj.error;
      }
      throw new ApiError(message, response.status);
    }

    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(
        'Pixora server is still waking up. Please try again in a few seconds.',
        undefined,
        true
      );
    }
    throw new ApiError(
      'Unable to reach Pixora server. Please check your connection and try again.'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function resolveMediaUrl(mediaPath?: string | null): string | undefined {
  if (!mediaPath) return undefined;
  const trimmed = mediaPath.trim();
  if (!trimmed) return undefined;
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_BASE_URL}${normalized}`;
}

function inferMediaType(
  mediaPath?: string | null,
  explicit?: string | null
): 'image' | 'video' | undefined {
  if (!mediaPath) return undefined;
  if (explicit === 'video' || explicit === 'image') return explicit;
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(mediaPath) ? 'video' : 'image';
}

function normalizeProduct(raw: ApiProduct, index: number): Product {
  const seedMatch = SEED_PRODUCTS.find(
    (s) => s.name.toLowerCase() === (raw.name || '').toLowerCase()
  );

  const fallbackVariant: Product['artworkVariant'] =
    raw.category === 'Frames'
      ? 'matte-black-frame'
      : raw.category === 'Customised Gifts'
      ? 'resin-keychain'
      : raw.category === 'Chocolates'
      ? 'ferrero-bouquet'
      : raw.category === 'Friends'
      ? 'friends-mug'
      : raw.category === 'Kids'
      ? 'kids-superhero'
      : raw.category === 'Birthday'
      ? 'neon-lamp'
      : undefined;

  return {
    id: String(raw.id ?? `prod-${index}`),
    name: raw.name,
    category: (raw.category || 'Frames') as ProductCategory,
    price: Number(raw.price) || 0,
    shop: raw.shop || 'A1 Frame Studio',
    wallColor: (raw.wall_color || raw.wallColor || seedMatch?.wallColor || 'Any') as WallColorTone,
    description: raw.description || seedMatch?.description,
    image: raw.image ? resolveMediaUrl(raw.image) : seedMatch?.image,
    artworkVariant: raw.image ? 'photo' : seedMatch?.artworkVariant || fallbackVariant,
    dominantHex: seedMatch?.dominantHex || '#6366F1',
    createdAt: raw.created_at,
  };
}

function normalizeOrder(raw: ApiOrder, index: number): Order {
  const price = Number(raw.price) || 0;
  const originalPrice = Number(raw.original_price ?? raw.price) || price;
  const validStatuses: OrderStatus[] = [
    'Pending',
    'Confirmed (SMS Sent)',
    'Packed',
    'Shipped',
    'Delivered',
    'Cancelled',
  ];
  const rawStatus = (raw.status || 'Pending') as OrderStatus;
  const status = validStatuses.includes(rawStatus) ? rawStatus : 'Pending';

  return {
    id: String(raw.id ?? `ORD-${index + 1}`),
    productId: String(raw.id ?? `ORD-${index + 1}`),
    productName: raw.item_name || raw.product_name || raw.productName || 'Custom Gift',
    category: (raw.category || 'Customised Gifts') as ProductCategory,
    shop: raw.shop || 'A1 Frame Studio',
    price,
    originalPrice,
    vipDiscountApplied: originalPrice > price,
    customerMobile: raw.mobile || raw.customer_mobile || raw.customerMobile || '',
    status,
    createdAt: raw.created_at || raw.timestamp || new Date().toISOString(),
    note: raw.note,
  };
}

function normalizeReview(raw: ApiReview, index: number): Review {
  const path = raw.media_path ?? raw.mediaPath ?? raw.media_url ?? null;
  const mediaUrl = resolveMediaUrl(path);
  return {
    id: String(raw.id ?? `rev-${index}`),
    shop: raw.shop || 'A1 Frame Studio',
    mobile: raw.mobile || '',
    rating: Number(raw.stars ?? raw.rating ?? 5),
    comment: raw.comment || '',
    createdAt: raw.created_at || raw.timestamp || new Date().toISOString(),
    mediaPath: path,
    mediaUrl,
    mediaType: inferMediaType(path, raw.media_type),
  };
}

function normalizeNotification(
  raw: ApiNotification,
  index: number,
  readSet: Set<string>
): AppNotification {
  const id = String(raw.id ?? `notif-${index}-${(raw.message || '').slice(0, 16)}`);
  const isRead = readSet.has(id);
  const rawType = raw.type;
  const type: AppNotification['type'] =
    rawType === 'order' || rawType === 'vip' || rawType === 'booking' || rawType === 'admin'
      ? rawType
      : 'broadcast';

  return {
    id,
    title: raw.title || 'Pixora Update',
    message: raw.message || '',
    type,
    targetMobile: raw.target_mobile ?? null,
    createdAt: raw.created_at || raw.timestamp || new Date().toISOString(),
    readBy: isRead ? ['__local__'] : [],
  };
}

function extractArray<T>(payload: unknown, keys: string[]): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
  }
  return [];
}

export function getShops(): Shop[] {
  return SEED_SHOPS;
}

// POST /auth/send-otp — JSON body: { mobile, role }
export async function sendOtp(
  mobile: string,
  role: UserRole
): Promise<{ success: boolean; demoOtp?: string; message?: string }> {
  const data = await apiRequest<ApiSendOtpResponse>('/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ mobile, role }),
  });

  return {
    success: data?.success !== false,
    demoOtp: data?.demo_otp || data?.otp,
    message: data?.message,
  };
}

// POST /auth/verify-otp — JSON body: { mobile, otp }
export async function verifyOtp(
  mobile: string,
  otp: string,
  requestedRole: UserRole
): Promise<{
  verified: boolean;
  role: UserRole;
  isVip: boolean;
  vipExpiry: string | null;
  adminSubExpiry: string | null;
  adminSubPlan: 'monthly' | 'yearly' | null;
  message?: string;
}> {
  const data = await apiRequest<ApiVerifyOtpResponse>('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ mobile, otp }),
  });

  const verified =
    data?.verified === true ||
    data?.success === true ||
    data?.status === 'ok' ||
    data?.status === 'verified' ||
    Boolean(data?.token) ||
    Boolean(data?.user) ||
    (data?.verified !== false && data?.success !== false && !data?.detail);

  const userObj = data?.user;
  const resolvedRole = (data?.role || userObj?.role || requestedRole) as UserRole;
  const isVip = Boolean(data?.is_vip ?? data?.vip ?? userObj?.is_vip ?? false);
  const vipExpiry = data?.vip_expiry ?? userObj?.vip_expiry ?? null;
  const adminSubExpiry =
    data?.admin_sub_expiry ?? data?.subscription_expiry ?? userObj?.admin_sub_expiry ?? null;

  return {
    verified,
    role: resolvedRole,
    isVip,
    vipExpiry,
    adminSubExpiry,
    adminSubPlan: data?.admin_sub_plan ?? null,
    message: data?.message,
  };
}

// POST /admin/activate-subscription — JSON body: { mobile, days }
export async function activateAdminSubscription(
  mobile: string,
  plan: 'monthly' | 'yearly'
): Promise<{ expiry: string; plan: 'monthly' | 'yearly' }> {
  const days = plan === 'yearly' ? 365 : 30;

  const data = await apiRequest<ApiSubscriptionResponse>('/admin/activate-subscription', {
    method: 'POST',
    body: JSON.stringify({ mobile, days }),
  });

  const expiry =
    data?.admin_sub_expiry ||
    data?.subscription_expiry ||
    data?.expiry ||
    new Date(Date.now() + days * 86400000).toISOString();

  return { expiry, plan };
}

// POST /user/activate-vip/{mobile}
export async function activateUserVip(
  mobile: string
): Promise<{ isVip: boolean; expiry: string }> {
  const data = await apiRequest<ApiVipResponse>(
    `/user/activate-vip/${encodeURIComponent(mobile)}`,
    { method: 'POST' }
  );

  const expiry =
    data?.vip_expiry ||
    data?.expiry ||
    new Date(Date.now() + 30 * 86400000).toISOString();

  return {
    isVip: data?.is_vip !== false && data?.vip !== false,
    expiry,
  };
}

// GET /products
export async function fetchProducts(): Promise<Product[]> {
  const data = await apiRequest<unknown>('/products', { method: 'GET' });
  const list = extractArray<ApiProduct>(data, ['products', 'data', 'items']);
  return list.map(normalizeProduct);
}

// POST /products — JSON body: { name, category, price, shop, wall_color }
export async function createProduct(input: {
  name: string;
  category: ProductCategory;
  price: number;
  shop: string;
  wallColor: WallColorTone;
}): Promise<Product> {
  const body = {
    name: input.name,
    category: input.category,
    price: Number(input.price),
    shop: input.shop,
    wall_color: input.wallColor,
  };
  const data = await apiRequest<ApiProduct | { product?: ApiProduct; id?: string | number }>(
    '/products',
    {
      method: 'POST',
      body: JSON.stringify(body),
    }
  );

  const createdRaw =
    data && typeof data === 'object' && 'product' in data && data.product
      ? data.product
      : { ...body, id: (data as { id?: string | number })?.id };

  return normalizeProduct(createdRaw as ApiProduct, 0);
}

// PUT /products/{id} — JSON body: { price }
export async function updateProductPrice(id: string, price: number): Promise<void> {
  await apiRequest<unknown>(`/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ price: Number(price) }),
  });
}

// DELETE /products/{id}
export async function deleteProduct(id: string): Promise<void> {
  await apiRequest<unknown>(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

// POST /orders — JSON body: { mobile, item_name, price, shop }
export async function createOrder(params: {
  product: Product;
  customerMobile: string;
  isVip: boolean;
}): Promise<Order> {
  const finalPrice = params.isVip
    ? Math.round(params.product.price * 0.85)
    : params.product.price;

  const payload = {
    mobile: params.customerMobile,
    item_name: params.product.name,
    price: finalPrice,
    shop: params.product.shop,
  };

  const data = await apiRequest<ApiOrder | { order?: ApiOrder; id?: string | number }>(
    '/orders',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );

  const rawOrder =
    data && typeof data === 'object' && 'order' in data && data.order
      ? data.order
      : {
          ...payload,
          id: (data as { id?: string | number })?.id,
          category: params.product.category,
          original_price: params.product.price,
        };

  return normalizeOrder(rawOrder as ApiOrder, 0);
}

// GET /orders/{mobile}
export async function fetchUserOrders(mobile: string): Promise<Order[]> {
  const data = await apiRequest<unknown>(`/orders/${encodeURIComponent(mobile)}`, {
    method: 'GET',
  });
  const list = extractArray<ApiOrder>(data, ['orders', 'data', 'items']);
  return list.map(normalizeOrder);
}

// GET /admin/orders
export async function fetchAllOrders(): Promise<Order[]> {
  const data = await apiRequest<unknown>('/admin/orders', { method: 'GET' });
  const list = extractArray<ApiOrder>(data, ['orders', 'data', 'items']);
  return list.map(normalizeOrder);
}

// PUT /admin/orders/{id} — JSON body: { status }
export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  await apiRequest<unknown>(`/admin/orders/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

// GET /reviews
export async function fetchReviews(): Promise<Review[]> {
  const data = await apiRequest<unknown>('/reviews', { method: 'GET' });
  const list = extractArray<ApiReview>(data, ['reviews', 'data', 'items']);
  return list.map(normalizeReview);
}

// POST /reviews — multipart/form-data: shop, mobile, stars, comment, optional media
export async function createReview(params: {
  shop: string;
  mobile: string;
  rating: number;
  comment: string;
  mediaFile?: File | null;
}): Promise<Review> {
  const form = new FormData();
  form.append('shop', params.shop);
  form.append('mobile', params.mobile);
  form.append('stars', String(params.rating));
  form.append('comment', params.comment);
  if (params.mediaFile) {
    form.append('media', params.mediaFile);
  }

  const data = await apiRequest<ApiReview | { review?: ApiReview; id?: string | number }>(
    '/reviews',
    {
      method: 'POST',
      body: form,
    }
  );

  const rawReview =
    data && typeof data === 'object' && 'review' in data && data.review
      ? data.review
      : {
          id: (data as { id?: string | number })?.id,
          shop: params.shop,
          mobile: params.mobile,
          stars: params.rating,
          comment: params.comment,
        };

  return normalizeReview(rawReview as ApiReview, 0);
}

// GET /notifications
export async function fetchNotifications(mobile?: string): Promise<AppNotification[]> {
  const data = await apiRequest<unknown>('/notifications', { method: 'GET' });
  const list = extractArray<ApiNotification>(data, ['notifications', 'data', 'items']);
  const readMap = readUiStore<Record<string, string[]>>(UI_KEYS.readNotifications, {});
  const readSet = new Set(mobile ? readMap[mobile] || [] : []);
  return list.map((raw, i) => normalizeNotification(raw, i, readSet));
}

// POST /notifications — JSON body: { message }
export async function pushNotification(message: string): Promise<void> {
  await apiRequest<unknown>('/notifications', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}

export function markAllNotificationsRead(mobile: string, notifIds: string[]): void {
  const readMap = readUiStore<Record<string, string[]>>(UI_KEYS.readNotifications, {});
  const merged = Array.from(new Set([...(readMap[mobile] || []), ...notifIds]));
  readMap[mobile] = merged;
  writeUiStore(UI_KEYS.readNotifications, readMap);
}

export function getRecentWatchIds(): string[] {
  return readUiStore<string[]>(UI_KEYS.recentWatch, []);
}

export function addRecentWatch(productId: string): string[] {
  const existing = readUiStore<string[]>(UI_KEYS.recentWatch, []).filter((id) => id !== productId);
  const next = [productId, ...existing].slice(0, 5);
  writeUiStore(UI_KEYS.recentWatch, next);
  return next;
}

// Wedding bookings & support queries stay local since no backend endpoint was listed for them
export function fetchWeddingBookings(mobile?: string): WeddingBooking[] {
  const list = readUiStore<WeddingBooking[]>(UI_KEYS.bookings, []);
  return mobile ? list.filter((b) => b.mobile === mobile) : list;
}

export function createWeddingBooking(
  input: Omit<WeddingBooking, 'id' | 'createdAt'>
): WeddingBooking {
  const booking: WeddingBooking = {
    ...input,
    id: `WED-${Math.floor(10000 + Math.random() * 90000)}`,
    createdAt: new Date().toISOString(),
  };
  const existing = readUiStore<WeddingBooking[]>(UI_KEYS.bookings, []);
  writeUiStore(UI_KEYS.bookings, [booking, ...existing]);
  return booking;
}

export function createSupportQuery(
  input: Omit<SupportQuery, 'id' | 'createdAt'>
): SupportQuery {
  const query: SupportQuery = {
    ...input,
    id: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: new Date().toISOString(),
  };
  const existing = readUiStore<SupportQuery[]>(UI_KEYS.support, []);
  writeUiStore(UI_KEYS.support, [query, ...existing]);
  return query;
}
