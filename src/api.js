const BASE = 'https://ecommerce.routemisr.com/api/v1';
const IMG_PRODUCTS = 'https://ecommerce.routemisr.com/Route-Academy-products/';
const IMG_CATEGORIES = 'https://ecommerce.routemisr.com/Route-Academy-categories/';
const IMG_BRANDS = 'https://ecommerce.routemisr.com/Route-Academy-brands/';

export function img(src, kind = 'products') {
  if (!src) return '';
  if (src.startsWith('http')) return src;
  const prefix = kind === 'categories' ? IMG_CATEGORIES : kind === 'brands' ? IMG_BRANDS : IMG_PRODUCTS;
  return prefix + src;
}

function headers() {
  const h = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('fc_token');
  if (token) h.token = token;
  return h;
}

async function req(path, options = {}) {
  const res = await fetch(BASE + path, { ...options, headers: headers() });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong, please try again');
  }
  return data;
}

export const api = {
  // auth
  signup: (body) => req('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  signin: (body) => req('/auth/signin', { method: 'POST', body: JSON.stringify(body) }),
  forgotPassword: (email) => req('/auth/forgotPasswords', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyResetCode: (resetCode) => req('/auth/verifyResetCode', { method: 'POST', body: JSON.stringify({ resetCode }) }),
  resetPassword: (email, newPassword) => req('/auth/resetPassword', { method: 'PUT', body: JSON.stringify({ email, newPassword }) }),

  // catalog
  products: (params = '') => req('/products' + params),
  product: (id) => req('/products/' + id),
  categories: () => req('/categories'),
  brands: () => req('/brands'),

  // cart
  getCart: () => req('/cart'),
  addToCart: (productId) => req('/cart', { method: 'POST', body: JSON.stringify({ productId }) }),
  updateCart: (productId, count) => req('/cart/' + productId, { method: 'PUT', body: JSON.stringify({ count }) }),
  removeFromCart: (productId) => req('/cart/' + productId, { method: 'DELETE' }),
  clearCart: () => req('/cart', { method: 'DELETE' }),

  // wishlist
  getWishlist: () => req('/wishlist'),
  addToWishlist: (productId) => req('/wishlist', { method: 'POST', body: JSON.stringify({ productId }) }),
  removeFromWishlist: (productId) => req('/wishlist/' + productId, { method: 'DELETE' }),

  // addresses
  getAddresses: () => req('/addresses'),
  addAddress: (body) => req('/addresses', { method: 'POST', body: JSON.stringify(body) }),
  removeAddress: (id) => req('/addresses/' + id, { method: 'DELETE' }),

  // orders
  cashOrder: (cartId, shippingAddress) => req('/orders/' + cartId, { method: 'POST', body: JSON.stringify({ shippingAddress }) }),
  checkoutSession: (cartId, shippingAddress, siteUrl) =>
    req('/orders/checkout-session/' + cartId + '?url=' + encodeURIComponent(siteUrl), { method: 'POST', body: JSON.stringify({ shippingAddress }) }),
  userOrders: (userId) => req('/orders/user/' + userId),
};

export function decodeUser(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { id: payload.id, name: payload.name, role: payload.role };
  } catch {
    return null;
  }
}
