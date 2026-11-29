import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { api, decodeUser, errorMessage } from './api';
import type { CartResponse, User } from './types';

export type ToastType = 'success' | 'error';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface StoreValue {
  user: User | null;
  login: (token: string, userData: User) => void;
  logout: () => void;
  cart: CartResponse | null;
  refreshCart: () => Promise<void>;
  cartCount: number;
  addToCart: (productId: string) => Promise<boolean>;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
  toast: (message: string, type?: ToastType) => void;
  toasts: Toast[];
}

const Store = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const token = localStorage.getItem('fc_token');
    const saved = localStorage.getItem('fc_user');
    if (!token) return null;
    try {
      const u: User | null = saved ? (JSON.parse(saved) as User) : decodeUser(token);
      if (u && !u.id) { const d = decodeUser(token); if (d) u.id = d.id; }
      return u;
    } catch { return null; }
  });
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!localStorage.getItem('fc_token')) { setCart(null); return; }
    try { setCart(await api.getCart()); } catch { setCart(null); }
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!localStorage.getItem('fc_token')) { setWishlistIds([]); return; }
    try {
      const res = await api.getWishlist();
      setWishlistIds((res.data || []).map((p) => p._id));
    } catch { setWishlistIds([]); }
  }, []);

  useEffect(() => { refreshCart(); refreshWishlist(); }, [user, refreshCart, refreshWishlist]);

  const login = (token: string, userData: User) => {
    localStorage.setItem('fc_token', token);
    localStorage.setItem('fc_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('fc_token');
    localStorage.removeItem('fc_user');
    setUser(null);
    setCart(null);
    setWishlistIds([]);
  };

  const addToCart = async (productId: string) => {
    if (!user) { toast('Please sign in first to add items to your cart', 'error'); return false; }
    try {
      await api.addToCart(productId);
      await refreshCart();
      toast('Product added to your cart');
      return true;
    } catch (e) { toast(errorMessage(e), 'error'); return false; }
  };

  const toggleWishlist = async (productId: string) => {
    if (!user) { toast('Please sign in first to use your wishlist', 'error'); return false; }
    try {
      if (wishlistIds.includes(productId)) {
        await api.removeFromWishlist(productId);
        setWishlistIds((ids) => ids.filter((id) => id !== productId));
        toast('Removed from your wishlist');
      } else {
        await api.addToWishlist(productId);
        setWishlistIds((ids) => [...ids, productId]);
        toast('Added to your wishlist');
      }
      return true;
    } catch (e) { toast(errorMessage(e), 'error'); return false; }
  };

  const cartCount = cart?.numOfCartItems || 0;

  return (
    <Store.Provider value={{
      user, login, logout,
      cart, refreshCart, cartCount, addToCart,
      wishlistIds, toggleWishlist, refreshWishlist,
      toast, toasts,
    }}>
      {children}
      <div className="toast-wrap" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <i className={`fa-solid ${t.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`}></i>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </Store.Provider>
  );
}

export const useStore = (): StoreValue => {
  const ctx = useContext(Store);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
