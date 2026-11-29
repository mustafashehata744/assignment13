// Shapes returned by the Route Misr e-commerce API (https://ecommerce.routemisr.com/api/v1).

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  image: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug?: string;
  image: string;
}

export interface Subcategory {
  _id: string;
  name: string;
  slug?: string;
  category?: string;
}

export interface Product {
  _id: string;
  id?: string;
  title: string;
  slug?: string;
  description?: string;
  quantity: number;
  sold?: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images?: string[];
  category?: Category;
  subcategory?: Subcategory[];
  brand?: Brand;
  ratingsAverage: number;
  ratingsQuantity: number;
}

/** Envelope for list endpoints. */
export interface ListResponse<T> {
  results?: number;
  data: T[];
}

/** Envelope for single-item endpoints. */
export interface ItemResponse<T> {
  data: T;
}

export interface CartItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface CartData {
  _id?: string;
  cartOwner?: string;
  products: CartItem[];
  totalCartPrice: number;
}

export interface CartResponse {
  status?: string;
  numOfCartItems: number;
  cartId: string;
  data: CartData;
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
}

export type AddressInput = Omit<Address, '_id'>;

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

export interface OrderItem {
  _id: string;
  count: number;
  price: number;
  product?: Partial<Pick<Product, '_id' | 'title' | 'imageCover'>>;
}

export interface Order {
  _id: string;
  id: number | string;
  createdAt: string;
  isDelivered?: boolean;
  isPaid?: boolean;
  paymentMethodType?: string;
  totalOrderPrice: number;
  cartItems?: OrderItem[];
  shippingAddress?: Partial<ShippingAddress>;
}

export interface User {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

export interface AuthResponse {
  message?: string;
  token: string;
  user: { name: string; email: string; role?: string };
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  rePassword: string;
  phone: string;
}

export interface SigninInput {
  email: string;
  password: string;
}

export interface CheckoutSessionResponse {
  session?: { url?: string };
}

export interface ResetPasswordResponse {
  token?: string;
}
