import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, decodeUser } from './api';

const Store = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('fc_token');
    const saved = localStorage.getItem('fc_user');
    if (!token) return null;
    try {
      const u = saved ? JSON.parse(saved) : decodeUser(token);
      if (u && !u.id) { const d = decodeUser(token); if (d) u.id = d.id; }
      return u;
    } catch { return null; }
  });
  const [cart, setCart] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'success') => {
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

  const login = (token, userData) => {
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

  const addToCart = async (productId) => {
    if (!user) { toast('Please sign in first to add items to your cart', 'error'); return false; }
    try {
      await api.addToCart(productId);
      await refreshCart();
      toast('Product added to your cart');
      return true;
    } catch (e) { toast(e.message, 'error'); return false; }
  };

  const toggleWishlist = async (productId) => {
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
    } catch (e) { toast(e.message, 'error'); return false; }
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

export const useStore = () => useContext(Store);
