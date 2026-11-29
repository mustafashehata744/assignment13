import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import type { Address, ShippingAddress } from '../types';
import { PageBanner, Spinner } from '../components/layout';
import { useStore } from '../store';

export default function Checkout() {
  const { user, cart, refreshCart, toast } = useStore();
  const nav = useNavigate();
  const [form, setForm] = useState<ShippingAddress>({ details: '', phone: '', city: '' });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) api.getAddresses().then((r) => setAddresses(r.data || [])).catch(() => {});
  }, [user]);

  if (!user) return (
    <div className="container section">
      <div className="empty-state">
        <i className="fa-solid fa-lock"></i>
        <h3>Sign in to check out</h3>
        <p>You need to be signed in to complete your order securely.</p>
        <Link to="/login" className="btn btn-primary">Sign In</Link>
      </div>
    </div>
  );

  const items = cart?.data?.products || [];
  if (cart && items.length === 0) return (
    <div className="container section">
      <div className="empty-state">
        <i className="fa-solid fa-cart-shopping"></i>
        <h3>Your cart is empty</h3>
        <p>Add some products before heading to checkout.</p>
        <Link to="/products" className="btn btn-primary">Start Shopping</Link>
      </div>
    </div>
  );
  if (!cart) return <div className="container section"><Spinner text="Preparing checkout..." /></div>;

  const subtotal = cart.data?.totalCartPrice || 0;
  const shipping = subtotal >= 500 ? 0 : 50;

  const set = (k: keyof ShippingAddress) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });
  const valid = form.details.trim().length >= 5 && form.phone.trim().length >= 8 && form.city.trim().length >= 2;

  const placeCashOrder = async () => {
    if (!valid) { toast('Please fill in your shipping address first', 'error'); return; }
    setBusy(true);
    try {
      await api.cashOrder(cart.cartId, form);
      await refreshCart();
      toast('Order placed successfully!');
      nav('/profile/orders');
    } catch (e) { toast(errorMessage(e), 'error'); }
    finally { setBusy(false); }
  };

  const payOnline = async () => {
    if (!valid) { toast('Please fill in your shipping address first', 'error'); return; }
    setBusy(true);
    try {
      const res = await api.checkoutSession(cart.cartId, form, window.location.origin + '/assignment13/profile/orders');
      if (res.session?.url) window.location.href = res.session.url;
      else throw new Error('Could not start online payment');
    } catch (e) { toast(errorMessage(e), 'error'); setBusy(false); }
  };

  return (
    <>
      <PageBanner crumb="Checkout" icon="fa-lock" title="Secure Checkout" subtitle="Almost there, tell us where to deliver" />
      <div className="container section checkout-layout">
        <div className="checkout-form card">
          <h2><i className="fa-solid fa-location-dot"></i> Shipping Address</h2>
          {addresses.length > 0 && (
            <div className="saved-addresses">
              <p className="muted">Saved addresses:</p>
              {addresses.map((a) => (
                <button key={a._id} className="saved-address" onClick={() => setForm({ details: a.details, phone: a.phone, city: a.city })}>
                  <i className="fa-solid fa-location-dot"></i>
                  <span><strong>{a.name}</strong> — {a.details}, {a.city}</span>
                </button>
              ))}
            </div>
          )}
          <label>Address Details *
            <textarea rows={3} placeholder="Street, building, apartment..." value={form.details} onChange={set('details')} />
          </label>
          <div className="form-row">
            <label>Phone Number *
              <input placeholder="01xxxxxxxxx" value={form.phone} onChange={set('phone')} />
            </label>
            <label>City *
              <input placeholder="Cairo" value={form.city} onChange={set('city')} />
            </label>
          </div>

          <h2 className="mt"><i className="fa-solid fa-credit-card"></i> Payment Method</h2>
          <div className="pay-methods">
            <button className="pay-method" disabled={busy} onClick={placeCashOrder}>
              <i className="fa-solid fa-money-bill-wave"></i>
              <div><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></div>
            </button>
            <button className="pay-method" disabled={busy} onClick={payOnline}>
              <i className="fa-regular fa-credit-card"></i>
              <div><strong>Online Payment</strong><small>Secure card payment via Stripe</small></div>
            </button>
          </div>
          {busy && <Spinner text="Processing your order..." />}
        </div>

        <aside className="order-summary">
          <div className="order-summary-head">
            <h3><i className="fa-solid fa-bag-shopping"></i> Your Order</h3>
            <p>{cart.numOfCartItems} item{cart.numOfCartItems === 1 ? '' : 's'}</p>
          </div>
          <div className="order-summary-body">
            {items.map((item) => (
              <div className="mini-item" key={item._id}>
                <span>{item.product.title} × {item.count}</span>
                <span>{item.price * item.count} EGP</span>
              </div>
            ))}
            <div className="sum-row"><span>Subtotal</span><span>{subtotal} EGP</span></div>
            <div className="sum-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `${shipping} EGP`}</span></div>
            <div className="sum-row sum-total"><span>Total</span><strong>{subtotal + shipping}<small> EGP</small></strong></div>
            <p className="secure-note"><i className="fa-solid fa-shield-halved"></i> 256-bit SSL secured checkout</p>
          </div>
        </aside>
      </div>
    </>
  );
}
