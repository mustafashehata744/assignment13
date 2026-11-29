import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode, ChangeEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api, errorMessage, img } from '../api';
import { PageBanner, Spinner } from '../components/layout';
import { ProductCard } from '../components/product';
import type { Address, AddressInput, Order, Product } from '../types';
import { useStore } from '../store';

export function Wishlist() {
  const { user, wishlistIds } = useStore();
  const [items, setItems] = useState<Product[] | null>(null);

  useEffect(() => {
    if (!user) return;
    api.getWishlist().then((r) => setItems(r.data || [])).catch(() => setItems([]));
  }, [user, wishlistIds]);

  if (!user) return (
    <>
      <PageBanner crumb="Wishlist" icon="fa-heart" title="My Wishlist" subtitle="Your saved favorites in one place" />
      <div className="container section">
        <div className="empty-state">
          <i className="fa-regular fa-heart"></i>
          <h3>Your wishlist is empty</h3>
          <p>Browse products and save your favorites here. Sign in to sync your wishlist across devices.</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
          <Link to="/login" className="btn btn-outline">Sign In</Link>
        </div>
      </div>
    </>
  );

  return (
    <>
      <PageBanner crumb="Wishlist" icon="fa-heart" title="My Wishlist" subtitle="Your saved favorites in one place" />
      <div className="container section">
        {!items ? <Spinner text="Loading your wishlist..." /> : items.length === 0 ? (
          <div className="empty-state">
            <i className="fa-regular fa-heart"></i>
            <h3>Your wishlist is empty</h3>
            <p>Tap the heart on any product to save it here.</p>
            <Link to="/products" className="btn btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="product-grid">
            {items.map((p) => <ProductCard key={p._id} product={{ ...p, imageCover: img(p.imageCover), images: (p.images || []).map((s) => img(s)) }} />)}
          </div>
        )}
      </div>
    </>
  );
}

function AccountShell({ children, subtitle }: { children: ReactNode; subtitle: string }) {
  return (
    <>
      <PageBanner crumb="My Account" icon="fa-circle-user" title="My Account" subtitle={subtitle} />
      <div className="container section account-layout">
        <aside className="account-nav card">
          <h4>My Account</h4>
          <NavLink to="/profile/orders"><span className="acct-nav-icon"><i className="fa-solid fa-box-open"></i></span> My Orders <i className="fa-solid fa-chevron-right"></i></NavLink>
          <NavLink to="/profile" end><span className="acct-nav-icon"><i className="fa-solid fa-location-dot"></i></span> My Addresses <i className="fa-solid fa-chevron-right"></i></NavLink>
          <NavLink to="/wishlist"><span className="acct-nav-icon"><i className="fa-regular fa-heart"></i></span> My Wishlist <i className="fa-solid fa-chevron-right"></i></NavLink>
        </aside>
        <div className="account-main">{children}</div>
      </div>
    </>
  );
}

export function Profile() {
  const { user, toast } = useStore();
  const nav = useNavigate();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AddressInput>({ name: '', details: '', phone: '', city: '' });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof AddressInput) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const load = () => api.getAddresses().then((r) => setAddresses(r.data || [])).catch(() => setAddresses([]));
  useEffect(() => { if (user) load(); }, [user]);
  useEffect(() => { if (!user) nav('/login'); }, [user, nav]);
  if (!user) return null;

  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.addAddress(form);
      toast('Address saved');
      setShowForm(false);
      setForm({ name: '', details: '', phone: '', city: '' });
      await load();
    } catch (err) { toast(errorMessage(err), 'error'); }
    finally { setBusy(false); }
  };

  const remove = async (id: string) => {
    try { await api.removeAddress(id); toast('Address removed'); await load(); }
    catch (err) { toast(errorMessage(err), 'error'); }
  };

  return (
    <AccountShell subtitle="Manage your addresses and account settings">
      <div className="account-main-head">
        <div>
          <h2>My Addresses</h2>
          <p className="muted">Manage your saved delivery addresses</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <i className="fa-solid fa-plus"></i> Add Address
        </button>
      </div>

      {showForm && (
        <form className="card address-form" onSubmit={add}>
          <div className="form-row">
            <label>Address Name *<input placeholder="Home, Work..." value={form.name} onChange={set('name')} required /></label>
            <label>City *<input placeholder="Cairo" value={form.city} onChange={set('city')} required /></label>
          </div>
          <label>Details *<textarea rows={2} placeholder="Street, building, apartment..." value={form.details} onChange={set('details')} required /></label>
          <label>Phone *<input placeholder="01012345678" value={form.phone} onChange={set('phone')} required /></label>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save Address'}</button>
        </form>
      )}

      {!addresses ? <Spinner text="Loading addresses..." /> : addresses.length === 0 ? (
        <div className="empty-state card">
          <i className="fa-solid fa-location-dot"></i>
          <h3>No Addresses Yet</h3>
          <p>Add your first delivery address to make checkout faster and easier.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><i className="fa-solid fa-plus"></i> Add Your First Address</button>
        </div>
      ) : (
        <div className="address-grid">
          {addresses.map((a) => (
            <div className="card address-card" key={a._id}>
              <div className="address-card-head">
                <span className="acct-nav-icon"><i className="fa-solid fa-location-dot"></i></span>
                <strong>{a.name}</strong>
                <button className="cart-remove" onClick={() => remove(a._id)} aria-label="Remove address"><i className="fa-solid fa-trash-can"></i></button>
              </div>
              <p>{a.details}</p>
              <p className="muted">{a.city} · {a.phone}</p>
            </div>
          ))}
        </div>
      )}
    </AccountShell>
  );
}

export function Orders() {
  const { user } = useStore();
  const nav = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => { if (!user) nav('/login'); }, [user, nav]);
  useEffect(() => {
    if (user?.id) api.userOrders(user.id).then((r) => setOrders(Array.isArray(r) ? (r as Order[]) : [])).catch(() => setOrders([]));
  }, [user]);
  if (!user) return null;

  return (
    <AccountShell subtitle="Track and review your past orders">
      <div className="account-main-head">
        <div>
          <h2>My Orders</h2>
          <p className="muted">Everything you've ordered, newest first</p>
        </div>
      </div>
      {!orders ? <Spinner text="Loading your orders..." /> : orders.length === 0 ? (
        <div className="empty-state card">
          <i className="fa-solid fa-box-open"></i>
          <h3>No orders yet</h3>
          <p>When you place an order it will show up here.</p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {[...orders].reverse().map((o) => (
            <div className="card order-card" key={o._id}>
              <div className="order-card-head">
                <div>
                  <strong>Order #{o.id}</strong>
                  <p className="muted">{new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="order-tags">
                  <span className={`pill ${o.isDelivered ? 'pill-green' : 'pill-gray'}`}>{o.isDelivered ? 'Delivered' : 'Processing'}</span>
                  <span className={`pill ${o.isPaid ? 'pill-green' : 'pill-gray'}`}>{o.isPaid ? 'Paid' : o.paymentMethodType === 'cash' ? 'Cash on Delivery' : 'Unpaid'}</span>
                </div>
                <strong className="order-total">{o.totalOrderPrice} EGP</strong>
              </div>
              <div className="order-items">
                {(o.cartItems || []).map((item) => (
                  <div className="order-item" key={item._id}>
                    <img src={img(item.product?.imageCover)} alt={item.product?.title} />
                    <div>
                      <p>{item.product?.title}</p>
                      <small className="muted">{item.count} × {item.price} EGP</small>
                    </div>
                  </div>
                ))}
              </div>
              {o.shippingAddress && (
                <p className="order-ship muted"><i className="fa-solid fa-location-dot"></i> {o.shippingAddress.details}, {o.shippingAddress.city} · {o.shippingAddress.phone}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </AccountShell>
  );
}
