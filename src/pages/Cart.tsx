import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage, img } from '../api';
import { PageBanner, Spinner } from '../components/layout';
import { useStore } from '../store';

const FREE_SHIPPING = 500;
const SHIPPING_FEE = 50;

export default function Cart() {
  const { user, cart, refreshCart, toast } = useStore();
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  if (!user) return (
    <>
      <PageBanner crumb="Shopping Cart" icon="fa-cart-shopping" title="Shopping Cart" subtitle="Review your items before checkout" />
      <div className="container section">
        <div className="empty-state">
          <i className="fa-solid fa-cart-shopping"></i>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything to your cart yet. Sign in to see your cart.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
          <Link to="/products" className="btn btn-outline">Start Shopping</Link>
        </div>
      </div>
    </>
  );

  if (!cart) return <div className="container section"><Spinner text="Loading your cart..." /><p className="center muted">Just a moment</p></div>;

  const items = cart.data?.products || [];
  const subtotal = cart.data?.totalCartPrice || 0;
  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING - subtotal);

  const update = async (productId: string, count: number) => {
    if (count < 1) return;
    setBusy(true);
    try { await api.updateCart(productId, count); await refreshCart(); }
    catch (e) { toast(errorMessage(e), 'error'); }
    finally { setBusy(false); }
  };

  const remove = async (productId: string) => {
    setBusy(true);
    try { await api.removeFromCart(productId); await refreshCart(); toast('Item removed from cart'); }
    catch (e) { toast(errorMessage(e), 'error'); }
    finally { setBusy(false); }
  };

  const clear = async () => {
    setBusy(true);
    try { await api.clearCart(); await refreshCart(); toast('Cart cleared'); }
    catch (e) { toast(errorMessage(e), 'error'); }
    finally { setBusy(false); }
  };

  return (
    <div className="container section-sm">
      <nav className="breadcrumb"><Link to="/">Home</Link> <span>/</span> <span>Shopping Cart</span></nav>
      <div className="cart-head">
        <span className="cart-head-icon"><i className="fa-solid fa-cart-shopping"></i></span>
        <div>
          <h1>Shopping Cart</h1>
          <p>You have <strong className="green">{cart.numOfCartItems} item{cart.numOfCartItems === 1 ? '' : 's'}</strong> in your cart</p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <i className="fa-solid fa-cart-shopping"></i>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added anything to your cart yet. Start exploring our products!</p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => {
              const p = item.product;
              return (
                <div className="cart-item" key={item._id}>
                  <Link to={`/products/${p._id}`} className="cart-item-img">
                    <img src={img(p.imageCover)} alt={p.title} />
                  </Link>
                  <div className="cart-item-info">
                    <h3><Link to={`/products/${p._id}`}>{p.title}</Link></h3>
                    <p className="cart-item-meta">
                      <span className="pill pill-green">{p.category?.name}</span>
                      <span className="dot">•</span>
                      <span className="muted">SKU: {p._id.slice(-6).toUpperCase()}</span>
                    </p>
                    <p className="cart-item-price"><strong>{item.price} EGP</strong> <span className="muted">per unit</span></p>
                    <span className="pd-stock in"><i className="fa-solid fa-circle"></i> In Stock</span>
                  </div>
                  <div className="cart-item-side">
                    <div className="qty-stepper">
                      <button disabled={busy} onClick={() => update(p._id, item.count - 1)} aria-label="Decrease"><i className="fa-solid fa-minus"></i></button>
                      <span>{item.count}</span>
                      <button disabled={busy} onClick={() => update(p._id, item.count + 1)} aria-label="Increase"><i className="fa-solid fa-plus"></i></button>
                    </div>
                    <div className="cart-item-total">
                      <small>Total</small>
                      <strong>{item.price * item.count} <small>EGP</small></strong>
                    </div>
                    <button className="cart-remove" disabled={busy} onClick={() => remove(p._id)} aria-label="Remove item">
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="cart-foot">
              <Link to="/products" className="linklike green"><i className="fa-solid fa-arrow-left"></i> Continue Shopping</Link>
              <button className="linklike muted" disabled={busy} onClick={clear}><i className="fa-regular fa-trash-can"></i> Clear all items</button>
            </div>
          </div>

          <aside className="order-summary">
            <div className="order-summary-head">
              <h3><i className="fa-solid fa-bag-shopping"></i> Order Summary</h3>
              <p>{cart.numOfCartItems} item{cart.numOfCartItems === 1 ? '' : 's'} in your cart</p>
            </div>
            <div className="order-summary-body">
              {remaining > 0 ? (
                <div className="ship-progress">
                  <p><i className="fa-solid fa-truck"></i> Add {remaining} EGP for free shipping</p>
                  <div className="ship-bar"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }}></span></div>
                </div>
              ) : (
                <div className="ship-progress done">
                  <p><i className="fa-solid fa-circle-check"></i> You got free shipping!</p>
                </div>
              )}
              <div className="sum-row"><span>Subtotal</span><span>{subtotal} EGP</span></div>
              <div className="sum-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : `${shipping} EGP`}</span></div>
              <div className="sum-row sum-total"><span>Total</span><strong>{total}<small> EGP</small></strong></div>
              <button className="btn btn-outline promo-btn" onClick={() => toast('Promo codes are applied automatically at checkout when available')}>
                <i className="fa-solid fa-tag"></i> Apply Promo Code
              </button>
              <button className="btn btn-primary btn-block" onClick={() => nav('/checkout')}>
                <i className="fa-solid fa-lock"></i> Secure Checkout
              </button>
              <p className="secure-note"><i className="fa-solid fa-shield-halved"></i> Secure Payment · 100% Protected</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
