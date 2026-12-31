import {
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SHOPS,
} from '../data/seed';
import {
  AdminCredentials,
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
  SiteSettings,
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

const REQUEST_TIMEOUT_MS = 8000;

export type ApiMode = 'checking' | 'live' | 'local';

type ApiModeListener = (mode: ApiMode) => void;
let currentApiMode: ApiMode = 'checking';
const modeListeners = new Set<ApiModeListener>();

function setApiMode(next: ApiMode): void {
  if (currentApiMode === next) return;
  currentApiMode = next;
  modeListeners.forEach((fn) => fn(next));
}

export function getApiMode(): ApiMode {
  return currentApiMode;
}

export function subscribeApiMode(listener: ApiModeListener): () => void {
  modeListeners.add(listener);
  listener(currentApiMode);
  return () => {
    modeListeners.delete(listener);
  };
}

const KEYS = {
  products: 'pixora_products_v1',
  shops: 'pixora_shops_v1',
  siteSettings: 'pixora_site_settings_v1',
  adminCreds: 'pixora_admin_creds_v1',
  orders: 'pixora_orders_v1',
  reviews: 'pixora_reviews_v1',
  notifications: 'pixora_notifications_v1',
  bookings: 'pixora_wedding_bookings_v1',
  support: 'pixora_support_queries_v1',
  vipUsers: 'pixora_vip_users_v1',
  adminSubs: 'pixora_admin_subs_v1',
  pendingOtps: 'pixora_pending_otps_v1',
  recentWatch: 'pixora_recent_watch_v1',
  readNotifications: 'pixora_read_notifs_v1',
} as const;

const DEFAULT_ADMIN_CREDS: AdminCredentials = {
  adminId: 'admin',
  password: 'pixora123',
};

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  supportPhone: '+91 98765 00000',
  supportEmail: 'support@pixoraapp.in',
};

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

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors (e.g., large video attachments)
  }
}

function ensureLocalSeeded(): void {
  try {
    if (!window.localStorage.getItem(KEYS.products)) {
      writeStore(KEYS.products, SEED_PRODUCTS);
    }
    if (!window.localStorage.getItem(KEYS.shops)) {
      writeStore(KEYS.shops, SEED_SHOPS);
    }
    if (!window.localStorage.getItem(KEYS.siteSettings)) {
      writeStore(KEYS.siteSettings, DEFAULT_SITE_SETTINGS);
    }
    if (!window.localStorage.getItem(KEYS.adminCreds)) {
      writeStore(KEYS.adminCreds, DEFAULT_ADMIN_CREDS);
    }
    if (!window.localStorage.getItem(KEYS.orders)) {
      writeStore(KEYS.orders, SEED_ORDERS);
    }
    if (!window.localStorage.getItem(KEYS.reviews)) {
      writeStore(KEYS.reviews, SEED_REVIEWS);
    }
    if (!window.localStorage.getItem(KEYS.notifications)) {
      writeStore(KEYS.notifications, SEED_NOTIFICATIONS);
    }
  } catch {
    // Ignore restricted storage environments
  }
}

// Keep ephemeral object URLs in memory for large video/photo uploads if localStorage quota fills
const memoryMediaMap = new Map<string, string>();

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL) {
    setApiMode('local');
    throw new ApiError('No backend URL configured');
  }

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
    if (text.trim()) {
      try {
        payload = JSON.parse(text);
      } catch {
        // Invalid JSON response (e.g. Render HTML wake-up page or 502 error page)
        throw new ApiError('Invalid JSON response from server', response.status);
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

    setApiMode('live');
    return payload as T;
  } catch (err) {
    if (err instanceof ApiError) {
      // Fall back to local mode on server errors or invalid responses
      if (!err.status || err.status >= 500 || err.status === 404) {
        setApiMode('local');
      }
      throw err;
    }
    setApiMode('local');
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Server wake-up timed out (8s). Using Local Demo Mode.', undefined, true);
    }
    throw new ApiError('Backend unreachable or blocked by CORS. Using Local Demo Mode.');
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
    id: String(raw.id ?? `PXR-${2400 + index}`),
    productId: String(raw.id ?? `PXR-${2400 + index}`),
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

function shouldFallback(err: unknown): boolean {
  if (!(err instanceof ApiError)) return true;
  if (!err.status) return true;
  return err.status >= 400;
}

export async function probeLiveServer(): Promise<boolean> {
  try {
    setApiMode('checking');
    await apiRequest<unknown>('/products', { method: 'GET' });
    return true;
  } catch {
    setApiMode('local');
    return false;
  }
}

export function getAdminCredentials(): AdminCredentials {
  ensureLocalSeeded();
  const stored = readStore<Partial<AdminCredentials>>(KEYS.adminCreds, DEFAULT_ADMIN_CREDS);
  return {
    adminId: (stored.adminId || DEFAULT_ADMIN_CREDS.adminId).trim(),
    password: stored.password || DEFAULT_ADMIN_CREDS.password,
  };
}

export function saveAdminCredentials(next: AdminCredentials): AdminCredentials {
  const cleaned: AdminCredentials = {
    adminId: next.adminId.trim() || DEFAULT_ADMIN_CREDS.adminId,
    password: next.password,
  };
  writeStore(KEYS.adminCreds, cleaned);
  return cleaned;
}

export function verifyAdminLogin(
  adminId: string,
  password: string
): { verified: boolean; adminId: string } {
  const creds = getAdminCredentials();
  const idOk = adminId.trim().toLowerCase() === creds.adminId.toLowerCase();
  const pwOk = password === creds.password;
  return { verified: idOk && pwOk, adminId: creds.adminId };
}

export function getSiteSettings(): SiteSettings {
  ensureLocalSeeded();
  const stored = readStore<Partial<SiteSettings>>(KEYS.siteSettings, DEFAULT_SITE_SETTINGS);
  return {
    supportPhone: stored.supportPhone?.trim() || DEFAULT_SITE_SETTINGS.supportPhone,
    supportEmail: stored.supportEmail?.trim() || DEFAULT_SITE_SETTINGS.supportEmail,
  };
}

export function saveSiteSettings(next: SiteSettings): SiteSettings {
  const cleaned: SiteSettings = {
    supportPhone: next.supportPhone.trim() || DEFAULT_SITE_SETTINGS.supportPhone,
    supportEmail: next.supportEmail.trim() || DEFAULT_SITE_SETTINGS.supportEmail,
  };
  writeStore(KEYS.siteSettings, cleaned);
  return cleaned;
}

export function getShops(): Shop[] {
  ensureLocalSeeded();
  const list = readStore<Shop[]>(KEYS.shops, SEED_SHOPS);
  return list.length > 0 ? list : SEED_SHOPS;
}

export function createShop(input: Omit<Shop, 'id'>): Shop[] {
  const current = getShops();
  const newShop: Shop = {
    ...input,
    id: `shop-${Date.now()}`,
  };
  const next = [...current, newShop];
  writeStore(KEYS.shops, next);
  return next;
}

export function updateShop(updated: Shop): Shop[] {
  const current = getShops();
  const next = current.map((s) => (s.id === updated.id ? updated : s));
  writeStore(KEYS.shops, next);
  return next;
}

export function deleteShop(id: string): Shop[] {
  const current = getShops();
  const next = current.filter((s) => s.id !== id);
  writeStore(KEYS.shops, next);
  return next;
}

// POST /auth/send-otp — JSON body: { mobile, role }
export async function sendOtp(
  mobile: string,
  role: UserRole
): Promise<{ success: boolean; demoOtp?: string; message?: string; usedFallback: boolean }> {
  try {
    const data = await apiRequest<ApiSendOtpResponse>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ mobile, role }),
    });
    return {
      success: data?.success !== false,
      demoOtp: data?.demo_otp || data?.otp,
      message: data?.message,
      usedFallback: false,
    };
  } catch {
    const otpMap = readStore<Record<string, string>>(KEYS.pendingOtps, {});
    const demoOtp = '1234';
    otpMap[`${role}:${mobile}`] = demoOtp;
    writeStore(KEYS.pendingOtps, otpMap);
    return {
      success: true,
      demoOtp,
      message: `Local Demo Mode — use OTP ${demoOtp}`,
      usedFallback: true,
    };
  }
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
  try {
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
      (data?.verified !== false &&
        data?.success !== false &&
        !data?.detail &&
        !data?.error);

    const userObj = data?.user;
    const resolvedRole = (data?.role || userObj?.role || requestedRole) as UserRole;
    const localVip = readStore<Record<string, { expiry: string }>>(KEYS.vipUsers, {})[mobile];
    const localAdmin = readStore<Record<string, { expiry: string; plan: 'monthly' | 'yearly' }>>(
      KEYS.adminSubs,
      {}
    )[mobile];

    const isVip = Boolean(
      data?.is_vip ??
        data?.vip ??
        userObj?.is_vip ??
        (localVip && new Date(localVip.expiry).getTime() > Date.now())
    );
    const vipExpiry = data?.vip_expiry ?? userObj?.vip_expiry ?? (isVip ? localVip?.expiry : null) ?? null;
    const adminSubExpiry =
      data?.admin_sub_expiry ??
      data?.subscription_expiry ??
      userObj?.admin_sub_expiry ??
      localAdmin?.expiry ??
      null;

    return {
      verified,
      role: resolvedRole,
      isVip,
      vipExpiry,
      adminSubExpiry,
      adminSubPlan: data?.admin_sub_plan ?? localAdmin?.plan ?? null,
      message: data?.message,
    };
  } catch (err) {
    // Reject only when backend explicitly returned 400/401/403 invalid OTP
    if (err instanceof ApiError && (err.status === 400 || err.status === 401 || err.status === 403)) {
      return {
        verified: false,
        role: requestedRole,
        isVip: false,
        vipExpiry: null,
        adminSubExpiry: null,
        adminSubPlan: null,
        message: err.message,
      };
    }

    // Automatic Local Demo Mode fallback
    const otpMap = readStore<Record<string, string>>(KEYS.pendingOtps, {});
    const expected = otpMap[`${requestedRole}:${mobile}`] || '1234';
    const verified = otp === expected || otp === '1234';

    const vipEntry = readStore<Record<string, { expiry: string }>>(KEYS.vipUsers, {})[mobile];
    const isVip = Boolean(vipEntry && new Date(vipEntry.expiry).getTime() > Date.now());
    const adminEntry = readStore<Record<string, { expiry: string; plan: 'monthly' | 'yearly' }>>(
      KEYS.adminSubs,
      {}
    )[mobile];

    return {
      verified,
      role: requestedRole,
      isVip,
      vipExpiry: isVip ? vipEntry.expiry : null,
      adminSubExpiry: adminEntry?.expiry || null,
      adminSubPlan: adminEntry?.plan || null,
      message: verified ? 'Verified in Local Demo Mode' : 'Invalid OTP. Use demo code 1234.',
    };
  }
}

// POST /admin/activate-subscription — JSON body: { mobile, days }
export async function activateAdminSubscription(
  mobile: string,
  plan: 'monthly' | 'yearly'
): Promise<{ expiry: string; plan: 'monthly' | 'yearly' }> {
  const days = plan === 'yearly' ? 365 : 30;
  let expiry = new Date(Date.now() + days * 86400000).toISOString();

  try {
    const data = await apiRequest<ApiSubscriptionResponse>('/admin/activate-subscription', {
      method: 'POST',
      body: JSON.stringify({ mobile, days }),
    });
    expiry =
      data?.admin_sub_expiry ||
      data?.subscription_expiry ||
      data?.expiry ||
      expiry;
  } catch (err) {
    if (!shouldFallback(err)) throw err;
  }

  const adminMap = readStore<Record<string, { expiry: string; plan: 'monthly' | 'yearly' }>>(
    KEYS.adminSubs,
    {}
  );
  adminMap[mobile] = { expiry, plan };
  writeStore(KEYS.adminSubs, adminMap);

  return { expiry, plan };
}

// POST /user/activate-vip/{mobile}
export async function activateUserVip(
  mobile: string
): Promise<{ isVip: boolean; expiry: string }> {
  let expiry = new Date(Date.now() + 30 * 86400000).toISOString();
  let isVip = true;

  try {
    const data = await apiRequest<ApiVipResponse>(
      `/user/activate-vip/${encodeURIComponent(mobile)}`,
      { method: 'POST' }
    );
    expiry = data?.vip_expiry || data?.expiry || expiry;
    isVip = data?.is_vip !== false && data?.vip !== false;
  } catch (err) {
    if (!shouldFallback(err)) throw err;
  }

  const vipMap = readStore<Record<string, { expiry: string }>>(KEYS.vipUsers, {});
  vipMap[mobile] = { expiry };
  writeStore(KEYS.vipUsers, vipMap);

  pushLocalNotification({
    title: 'Pixora VIP Activated',
    message:
      'Your 15% VIP discount, free delivery across Tamil Nadu, and priority AI Pencil Art queue are now active.',
    type: 'vip',
    targetMobile: mobile,
  });

  return { isVip, expiry };
}

function pushLocalNotification(params: {
  title: string;
  message: string;
  type: AppNotification['type'];
  targetMobile?: string | null;
}): AppNotification {
  ensureLocalSeeded();
  const list = readStore<AppNotification[]>(KEYS.notifications, SEED_NOTIFICATIONS);
  const nextItem: AppNotification = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    title: params.title,
    message: params.message,
    type: params.type,
    targetMobile: params.targetMobile ?? null,
    createdAt: new Date().toISOString(),
    readBy: [],
  };
  writeStore(KEYS.notifications, [nextItem, ...list]);
  return nextItem;
}

// GET /products
export async function fetchProducts(): Promise<Product[]> {
  ensureLocalSeeded();
  try {
    const data = await apiRequest<unknown>('/products', { method: 'GET' });
    const list = extractArray<ApiProduct>(data, ['products', 'data', 'items']);
    if (list.length > 0) {
      const localList = readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
      const localMap = new Map(localList.map((p) => [p.id, p]));
      const normalized = list.map((raw, idx) => {
        const base = normalizeProduct(raw, idx);
        const existing = localMap.get(base.id);
        return existing
          ? {
              ...base,
              image: raw.image ? base.image : existing.image || base.image,
              description: raw.description || existing.description || base.description,
              artworkVariant:
                raw.image || existing.image ? 'photo' : base.artworkVariant || existing.artworkVariant,
            }
          : base;
      });
      writeStore(KEYS.products, normalized);
      return normalized;
    }
    return readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
  } catch {
    return readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
  }
}

// POST /products — JSON body: { name, category, price, shop, wall_color }
export async function createProduct(input: {
  name: string;
  category: ProductCategory;
  price: number;
  shop: string;
  wallColor: WallColorTone;
  description?: string;
  image?: string;
}): Promise<Product> {
  const body = {
    name: input.name,
    category: input.category,
    price: Number(input.price),
    shop: input.shop,
    wall_color: input.wallColor,
  };

  try {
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
        : { ...body, id: (data as { id?: string | number })?.id ?? `prod-${Date.now()}` };
    const product: Product = {
      ...normalizeProduct(createdRaw as ApiProduct, 0),
      description: input.description,
      image: input.image || normalizeProduct(createdRaw as ApiProduct, 0).image,
      artworkVariant: input.image
        ? 'photo'
        : normalizeProduct(createdRaw as ApiProduct, 0).artworkVariant,
    };
    const localList = readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
    writeStore(KEYS.products, [product, ...localList.filter((p) => p.id !== product.id)]);
    return product;
  } catch {
    ensureLocalSeeded();
    const localList = readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
    const base = normalizeProduct({ ...body, id: `prod-${Date.now()}` }, 0);
    const product: Product = {
      ...base,
      description: input.description,
      image: input.image || base.image,
      artworkVariant: input.image ? 'photo' : base.artworkVariant,
    };
    writeStore(KEYS.products, [product, ...localList]);
    return product;
  }
}

// PUT /products/{id} — updates full product locally & syncs price/fields with backend
export async function updateProduct(
  id: string,
  patch: Partial<Pick<Product, 'name' | 'category' | 'price' | 'shop' | 'wallColor' | 'description' | 'image'>>
): Promise<void> {
  const payload: Record<string, unknown> = {};
  if (patch.price !== undefined) payload.price = Number(patch.price);
  if (patch.name !== undefined) payload.name = patch.name;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.shop !== undefined) payload.shop = patch.shop;
  if (patch.wallColor !== undefined) payload.wall_color = patch.wallColor;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.image !== undefined) payload.image = patch.image;

  try {
    await apiRequest<unknown>(`/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  } catch {
    // Fallback: try minimal { price } update for strict FastAPI schemas
    if (patch.price !== undefined) {
      try {
        await apiRequest<unknown>(`/products/${encodeURIComponent(id)}`, {
          method: 'PUT',
          body: JSON.stringify({ price: Number(patch.price) }),
        });
      } catch {
        // Fall through to local update
      }
    }
  }

  ensureLocalSeeded();
  const localList = readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
  writeStore(
    KEYS.products,
    localList.map((p) => {
      if (p.id !== id) return p;
      const nextImg = patch.image !== undefined ? patch.image || undefined : p.image;
      return {
        ...p,
        ...patch,
        price: patch.price !== undefined ? Number(patch.price) : p.price,
        image: nextImg,
        artworkVariant: nextImg ? 'photo' : p.artworkVariant,
      };
    })
  );
}

// PUT /products/{id} — JSON body: { price }
export async function updateProductPrice(id: string, price: number): Promise<void> {
  return updateProduct(id, { price });
}

// DELETE /products/{id}
export async function deleteProduct(id: string): Promise<void> {
  try {
    await apiRequest<unknown>(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  } catch {
    // Fall through to local delete
  }

  ensureLocalSeeded();
  const localList = readStore<Product[]>(KEYS.products, SEED_PRODUCTS);
  writeStore(
    KEYS.products,
    localList.filter((p) => p.id !== id)
  );
}

// POST /orders — JSON body: { mobile, item_name, price, shop }
export async function createOrder(params: {
  product: Product;
  customerMobile: string;
  isVip: boolean;
  note?: string;
}): Promise<Order> {
  ensureLocalSeeded();
  const finalPrice = params.isVip
    ? Math.round(params.product.price * 0.85)
    : params.product.price;

  const payload = {
    mobile: params.customerMobile,
    item_name: params.product.name,
    price: finalPrice,
    shop: params.product.shop,
  };

  let created: Order;

  try {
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
            id: (data as { id?: string | number })?.id ?? `PXR-${Math.floor(1000 + Math.random() * 9000)}`,
            category: params.product.category,
            original_price: params.product.price,
            note: params.note,
          };

    created = normalizeOrder(rawOrder as ApiOrder, 0);
    if (params.note && !created.note) {
      created.note = params.note;
    }
    if (params.isVip && created.originalPrice <= created.price) {
      created.originalPrice = params.product.price;
      created.vipDiscountApplied = created.originalPrice > created.price;
    }
  } catch {
    created = {
      id: `PXR-${Math.floor(1000 + Math.random() * 9000)}`,
      productId: params.product.id,
      productName: params.product.name,
      category: params.product.category,
      shop: params.product.shop,
      price: finalPrice,
      originalPrice: params.product.price,
      vipDiscountApplied: params.isVip,
      customerMobile: params.customerMobile,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      note: params.note,
    };
  }

  const localOrders = readStore<Order[]>(KEYS.orders, SEED_ORDERS);
  writeStore(KEYS.orders, [created, ...localOrders.filter((o) => o.id !== created.id)]);

  pushLocalNotification({
    title: `Order Placed · ${created.id}`,
    message: `${created.productName} ordered from ${created.shop} for ₹${created.price.toLocaleString(
      'en-IN'
    )}. SMS alert sent to +91 ${created.customerMobile}.`,
    type: 'order',
    targetMobile: created.customerMobile,
  });

  return created;
}

// GET /orders/{mobile}
export async function fetchUserOrders(mobile: string): Promise<Order[]> {
  ensureLocalSeeded();
  try {
    const data = await apiRequest<unknown>(`/orders/${encodeURIComponent(mobile)}`, {
      method: 'GET',
    });
    const list = extractArray<ApiOrder>(data, ['orders', 'data', 'items']);
    return list.map(normalizeOrder);
  } catch {
    const localOrders = readStore<Order[]>(KEYS.orders, SEED_ORDERS);
    return localOrders.filter((o) => o.customerMobile === mobile);
  }
}

// GET /admin/orders
export async function fetchAllOrders(): Promise<Order[]> {
  ensureLocalSeeded();
  try {
    const data = await apiRequest<unknown>('/admin/orders', { method: 'GET' });
    const list = extractArray<ApiOrder>(data, ['orders', 'data', 'items']);
    const normalized = list.map(normalizeOrder);
    writeStore(KEYS.orders, normalized);
    return normalized;
  } catch {
    return readStore<Order[]>(KEYS.orders, SEED_ORDERS);
  }
}

// PUT /admin/orders/{id} — JSON body: { status }
export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  try {
    await apiRequest<unknown>(`/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  } catch {
    // Fall through to local update
  }

  ensureLocalSeeded();
  const localOrders = readStore<Order[]>(KEYS.orders, SEED_ORDERS);
  let targetOrder: Order | undefined;
  const next = localOrders.map((o) => {
    if (o.id === id) {
      targetOrder = { ...o, status };
      return targetOrder;
    }
    return o;
  });
  writeStore(KEYS.orders, next);

  if (targetOrder) {
    pushLocalNotification({
      title: `Order Update · ${targetOrder.id}`,
      message: `${targetOrder.productName} status changed to ${status}.`,
      type: 'order',
      targetMobile: targetOrder.customerMobile,
    });
  }
}

// GET /reviews
export async function fetchReviews(): Promise<Review[]> {
  ensureLocalSeeded();
  try {
    const data = await apiRequest<unknown>('/reviews', { method: 'GET' });
    const list = extractArray<ApiReview>(data, ['reviews', 'data', 'items']);
    return list.map(normalizeReview);
  } catch {
    const localReviews = readStore<Review[]>(KEYS.reviews, SEED_REVIEWS);
    return localReviews.map((r) => ({
      ...r,
      mediaUrl: r.mediaUrl || memoryMediaMap.get(r.id),
    }));
  }
}

// POST /reviews — multipart/form-data: shop, mobile, stars, comment, optional media
export async function createReview(params: {
  shop: string;
  mobile: string;
  rating: number;
  comment: string;
  mediaFile?: File | null;
  mediaPreviewUrl?: string;
  mediaType?: 'image' | 'video';
}): Promise<Review> {
  ensureLocalSeeded();
  try {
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
            id: (data as { id?: string | number })?.id ?? `rev-${Date.now()}`,
            shop: params.shop,
            mobile: params.mobile,
            stars: params.rating,
            comment: params.comment,
          };

    const normalized = normalizeReview(rawReview as ApiReview, 0);
    if (!normalized.mediaUrl && params.mediaPreviewUrl) {
      normalized.mediaUrl = params.mediaPreviewUrl;
      normalized.mediaType = params.mediaType;
    }
    return normalized;
  } catch {
    const id = `rev-${Date.now()}`;
    let safeMediaUrl = params.mediaPreviewUrl;

    // For large files that might exceed localStorage quota, create an in-session object URL
    if (params.mediaFile && safeMediaUrl && safeMediaUrl.length > 900_000) {
      safeMediaUrl = URL.createObjectURL(params.mediaFile);
      memoryMediaMap.set(id, safeMediaUrl);
    }

    const review: Review = {
      id,
      shop: params.shop,
      mobile: params.mobile,
      rating: params.rating,
      comment: params.comment,
      createdAt: new Date().toISOString(),
      mediaUrl: safeMediaUrl,
      mediaType: params.mediaType,
    };

    const localReviews = readStore<Review[]>(KEYS.reviews, SEED_REVIEWS);
    const persistCopy: Review =
      safeMediaUrl && safeMediaUrl.startsWith('blob:')
        ? { ...review, mediaUrl: undefined }
        : review;
    writeStore(KEYS.reviews, [persistCopy, ...localReviews]);
    return review;
  }
}

// GET /notifications
export async function fetchNotifications(mobile?: string): Promise<AppNotification[]> {
  ensureLocalSeeded();
  const readMap = readStore<Record<string, string[]>>(KEYS.readNotifications, {});
  const readSet = new Set(mobile ? readMap[mobile] || [] : []);

  try {
    const data = await apiRequest<unknown>('/notifications', { method: 'GET' });
    const list = extractArray<ApiNotification>(data, ['notifications', 'data', 'items']);
    const liveItems = list.map((raw, i) => normalizeNotification(raw, i, readSet));
    const localPersonal = readStore<AppNotification[]>(KEYS.notifications, [])
      .filter((n) => n.targetMobile && (!mobile || n.targetMobile === mobile))
      .map((n) => ({
        ...n,
        readBy: readSet.has(n.id)
          ? Array.from(new Set([...(n.readBy || []), '__local__']))
          : n.readBy || [],
      }));
    const seen = new Set(liveItems.map((n) => n.id));
    return [...localPersonal.filter((n) => !seen.has(n.id)), ...liveItems];
  } catch {
    const localList = readStore<AppNotification[]>(KEYS.notifications, SEED_NOTIFICATIONS);
    return localList
      .filter((n) => !n.targetMobile || !mobile || n.targetMobile === mobile)
      .map((n) => ({
        ...n,
        readBy: readSet.has(n.id)
          ? Array.from(new Set([...(n.readBy || []), '__local__']))
          : n.readBy || [],
      }));
  }
}

// POST /notifications — JSON body: { message }
export async function pushNotification(title: string, message: string): Promise<void> {
  const combined = title ? `${title}: ${message}` : message;
  try {
    await apiRequest<unknown>('/notifications', {
      method: 'POST',
      body: JSON.stringify({ message: combined }),
    });
  } catch {
    // Fall through to local notification
  }

  pushLocalNotification({
    title: title || 'Announcement',
    message,
    type: 'broadcast',
    targetMobile: null,
  });
}

export function markAllNotificationsRead(mobile: string, notifIds: string[]): void {
  const readMap = readStore<Record<string, string[]>>(KEYS.readNotifications, {});
  readMap[mobile] = Array.from(new Set([...(readMap[mobile] || []), ...notifIds]));
  writeStore(KEYS.readNotifications, readMap);
}

export function getRecentWatchIds(): string[] {
  return readStore<string[]>(KEYS.recentWatch, []);
}

export function addRecentWatch(productId: string): string[] {
  const existing = readStore<string[]>(KEYS.recentWatch, []).filter((id) => id !== productId);
  const next = [productId, ...existing].slice(0, 5);
  writeStore(KEYS.recentWatch, next);
  return next;
}

export function fetchWeddingBookings(mobile?: string): WeddingBooking[] {
  const list = readStore<WeddingBooking[]>(KEYS.bookings, []);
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
  const existing = readStore<WeddingBooking[]>(KEYS.bookings, []);
  writeStore(KEYS.bookings, [booking, ...existing]);

  pushLocalNotification({
    title: `Wedding Booking · ${booking.id}`,
    message: `${booking.packageName} reserved for ${booking.coupleName} on ${booking.weddingDate} (${booking.venue}). Confirmation SMS sent.`,
    type: 'booking',
    targetMobile: booking.mobile,
  });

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
  const existing = readStore<SupportQuery[]>(KEYS.support, []);
  writeStore(KEYS.support, [query, ...existing]);
  return query;
}
