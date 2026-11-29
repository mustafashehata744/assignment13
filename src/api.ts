import type {
  Address, AddressInput, AuthResponse, Brand, CartResponse, Category, CheckoutSessionResponse,
  ItemResponse, ListResponse, Product, ResetPasswordResponse, ShippingAddress,
  SigninInput, SignupInput, User,
} from './types';

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

const BASE = 'https://ecommerce.routemisr.com/api/v1';
const IMG_PRODUCTS = 'https://ecommerce.routemisr.com/Route-Academy-products/';
const IMG_CATEGORIES = 'https://ecommerce.routemisr.com/Route-Academy-categories/';
const IMG_BRANDS = 'https://ecommerce.routemisr.com/Route-Academy-brands/';

export type ImageKind = 'products' | 'categories' | 'brands';

export function img(src: string | undefined | null, kind: ImageKind = 'products'): string {
  if (!src) return '';
  if (src.startsWith('http')) return src;
  const prefix = kind === 'categories' ? IMG_CATEGORIES : kind === 'brands' ? IMG_BRANDS : IMG_PRODUCTS;
  return prefix + src;
}

function headers(): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('fc_token');
  if (token) h.token = token;
  return h;
}

async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, { ...options, headers: headers() });
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { message?: string } | null)?.message;
    throw new Error(message || 'Something went wrong, please try again');
  }
  return data as T;
}

export const api = {
  // auth
  signup: (body: SignupInput) => req<AuthResponse>('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  signin: (body: SigninInput) => req<AuthResponse>('/auth/signin', { method: 'POST', body: JSON.stringify(body) }),
  forgotPassword: (email: string) => req<unknown>('/auth/forgotPasswords', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyResetCode: (resetCode: string) => req<unknown>('/auth/verifyResetCode', { method: 'POST', body: JSON.stringify({ resetCode }) }),
  resetPassword: (email: string, newPassword: string) =>
    req<ResetPasswordResponse>('/auth/resetPassword', { method: 'PUT', body: JSON.stringify({ email, newPassword }) }),

  // catalog
  products: (params = '') => req<ListResponse<Product>>('/products' + params),
  product: (id: string) => req<ItemResponse<Product>>('/products/' + id),
  categories: () => req<ListResponse<Category>>('/categories'),
  brands: () => req<ListResponse<Brand>>('/brands'),

  // cart
  getCart: () => req<CartResponse>('/cart'),
  addToCart: (productId: string) => req<unknown>('/cart', { method: 'POST', body: JSON.stringify({ productId }) }),
  updateCart: (productId: string, count: number) => req<unknown>('/cart/' + productId, { method: 'PUT', body: JSON.stringify({ count }) }),
  removeFromCart: (productId: string) => req<unknown>('/cart/' + productId, { method: 'DELETE' }),
  clearCart: () => req<unknown>('/cart', { method: 'DELETE' }),

  // wishlist
  getWishlist: () => req<ListResponse<Product>>('/wishlist'),
  addToWishlist: (productId: string) => req<unknown>('/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),
  removeFromWishlist: (productId: string) => req<unknown>('/wishlist/' + productId, { method: 'DELETE' }),

  // addresses
  getAddresses: () => req<ListResponse<Address>>('/addresses'),
  addAddress: (body: AddressInput) => req<unknown>('/addresses', { method: 'POST', body: JSON.stringify(body) }),
  removeAddress: (id: string) => req<unknown>('/addresses/' + id, { method: 'DELETE' }),

  // orders
  cashOrder: (cartId: string, shippingAddress: ShippingAddress) =>
    req<unknown>('/orders/' + cartId, { method: 'POST', body: JSON.stringify({ shippingAddress }) }),
  checkoutSession: (cartId: string, shippingAddress: ShippingAddress, siteUrl: string) =>
    req<CheckoutSessionResponse>('/orders/checkout-session/' + cartId + '?url=' + encodeURIComponent(siteUrl), {
      method: 'POST',
      body: JSON.stringify({ shippingAddress }),
    }),
  // The API answers with a bare array on success; callers still guard with Array.isArray.
  userOrders: (userId: string) => req<unknown>('/orders/user/' + userId),
};

interface TokenPayload {
  id?: string;
  name?: string;
  role?: string;
}

export function decodeUser(token: string): User | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1])) as TokenPayload;
    return { id: payload.id, name: payload.name, role: payload.role };
  } catch {
    return null;
  }
}
