import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { api } from '../api';
import type { Category } from '../types';

export function TopBar() {
  const { user, logout } = useStore();
  return (
    <div className="topbar">
      <div className="container topbar-in">
        <div className="topbar-left">
          <span><i className="fa-solid fa-truck-fast"></i> Free Shipping on Orders 500 EGP</span>
          <span><i className="fa-solid fa-leaf"></i> New Arrivals Daily</span>
        </div>
        <div className="topbar-right">
          <a href="tel:+18001234567"><i className="fa-solid fa-phone"></i> +1 (800) 123-4567</a>
          <a href="mailto:support@freshcart.com"><i className="fa-regular fa-envelope"></i> support@freshcart.com</a>
          {user ? (
            <>
              <Link to="/profile"><i className="fa-regular fa-user"></i> {user.name}</Link>
              <button className="linklike" onClick={logout}><i className="fa-solid fa-arrow-right-from-bracket"></i> Sign Out</button>
            </>
          ) : (
            <>
              <Link to="/login"><i className="fa-regular fa-user"></i> Sign In</Link>
              <Link to="/signup"><i className="fa-solid fa-user-plus"></i> Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const { user, logout, cartCount } = useStore();
  const [cats, setCats] = useState<Category[]>([]);
  const [catOpen, setCatOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const catRef = useRef<HTMLDivElement>(null);
  const acctRef = useRef<HTMLDivElement>(null);

  useEffect(() => { api.categories().then((r) => setCats(r.data || [])).catch(() => {}); }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (catRef.current && !catRef.current.contains(target)) setCatOpen(false);
      if (acctRef.current && !acctRef.current.contains(target)) setAcctOpen(false);
    };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const submitSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    nav(q.trim() ? `/products?search=${encodeURIComponent(q.trim())}` : '/products');
  };

  return (
    <header className="header">
      <div className="container header-in">
        <Link to="/" className="logo"><img src="/assignment13/assets/freshcart-logo.svg" alt="FreshCart" /></Link>
        <form className="search" onSubmit={submitSearch}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for products, brands and more..." />
          <button type="submit" aria-label="Search"><i className="fa-solid fa-magnifying-glass"></i></button>
        </form>
        <nav className="mainnav">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/products">Shop</NavLink>
          <div className="nav-dd" ref={catRef}>
            <button className="linklike nav-dd-btn" onClick={() => setCatOpen(!catOpen)}>
              Categories <i className="fa-solid fa-chevron-down"></i>
            </button>
            {catOpen && (
              <div className="dd-menu">
                <Link to="/categories" onClick={() => setCatOpen(false)}><i className="fa-solid fa-layer-group"></i> All Categories</Link>
                {cats.map((c) => (
                  <Link key={c._id} to={`/products?category=${c._id}`} onClick={() => setCatOpen(false)}>{c.name}</Link>
                ))}
              </div>
            )}
          </div>
          <NavLink to="/brands">Brands</NavLink>
        </nav>
        <Link to="/contact" className="support-link">
          <i className="fa-solid fa-headset"></i>
          <span><small>Support</small>24/7 Help</span>
        </Link>
        <Link to="/wishlist" className="icon-link" aria-label="Wishlist"><i className="fa-regular fa-heart"></i></Link>
        <Link to="/cart" className="icon-link cart-icon" aria-label="Cart">
          <i className="fa-solid fa-cart-shopping"></i>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
        {user ? (
          <div className="nav-dd" ref={acctRef}>
            <button className="acct-btn" onClick={() => setAcctOpen(!acctOpen)} aria-label="Account">
              <i className="fa-regular fa-circle-user"></i>
            </button>
            {acctOpen && (
              <div className="dd-menu acct-menu">
                <div className="acct-head">
                  <i className="fa-regular fa-circle-user"></i>
                  <div><strong>{user.name}</strong><small>{user.email}</small></div>
                </div>
                <Link to="/profile" onClick={() => setAcctOpen(false)}><i className="fa-regular fa-user"></i> My Profile</Link>
                <Link to="/profile/orders" onClick={() => setAcctOpen(false)}><i className="fa-solid fa-box-open"></i> My Orders</Link>
                <Link to="/wishlist" onClick={() => setAcctOpen(false)}><i className="fa-regular fa-heart"></i> My Wishlist</Link>
                <Link to="/profile" onClick={() => setAcctOpen(false)}><i className="fa-regular fa-address-book"></i> Addresses</Link>
                <button className="linklike danger" onClick={() => { setAcctOpen(false); logout(); }}>
                  <i className="fa-solid fa-arrow-right-from-bracket"></i> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="btn btn-primary btn-signin"><i className="fa-regular fa-user"></i> Sign In</Link>
        )}
      </div>
    </header>
  );
}

const footerFeatures = [
  { icon: 'fa-truck-fast', title: 'Free Shipping', text: 'On orders over 500 EGP' },
  { icon: 'fa-rotate-left', title: 'Easy Returns', text: '14-day return policy' },
  { icon: 'fa-shield-halved', title: 'Secure Payment', text: '100% secure checkout' },
  { icon: 'fa-headset', title: '24/7 Support', text: 'Contact us anytime' },
];

export function FeatureStrip() {
  return (
    <div className="feature-strip">
      <div className="container feature-strip-in">
        {footerFeatures.map((f) => (
          <div key={f.title} className="feature-mini">
            <span className="feature-mini-icon"><i className={`fa-solid ${f.icon}`}></i></span>
            <div><strong>{f.title}</strong><small>{f.text}</small></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer>
      <FeatureStrip />
      <div className="footer-main">
        <div className="container footer-grid">
          <div className="footer-about">
            <Link to="/" className="logo"><img src="/assignment13/assets/freshcart-logo.svg" alt="FreshCart Logo" /></Link>
            <p>FreshCart is your one-stop destination for quality products. From fashion to electronics, we bring you the best brands at competitive prices with a seamless shopping experience.</p>
            <p><i className="fa-solid fa-phone"></i> <a href="tel:+18001234567">+1 (800) 123-4567</a></p>
            <p><i className="fa-regular fa-envelope"></i> <a href="mailto:support@freshcart.com">support@freshcart.com</a></p>
            <p><i className="fa-solid fa-location-dot"></i> 123 Commerce Street, New York, NY 10001</p>
          </div>
          <div>
            <h4>Shop</h4>
            <ul>
              <li><Link to="/products">All Products</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/brands">Brands</Link></li>
              <li><Link to="/products?category=6439d58a0049ad0b52b9003f">Electronics</Link></li>
              <li><Link to="/products?category=6439d2d167d9aa4ca970649f">Men's Fashion</Link></li>
              <li><Link to="/products?category=6439d5b90049ad0b52b90048">Women's Fashion</Link></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/profile/orders">Order History</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/signup">Create Account</Link></li>
            </ul>
          </div>
          <div>
            <h4>Support</h4>
            <ul>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/help">Help Center</Link></li>
              <li><Link to="/shipping">Shipping Info</Link></li>
              <li><Link to="/returns">Returns &amp; Refunds</Link></li>
              <li><Link to="/track-order">Track Order</Link></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/cookies">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>© 2026 FreshCart. All rights reserved.</p>
          <p className="pay"><i className="fa-brands fa-cc-visa"></i> Visa <i className="fa-brands fa-cc-mastercard"></i> Mastercard <i className="fa-brands fa-cc-paypal"></i> PayPal</p>
        </div>
      </div>
    </footer>
  );
}

interface PageBannerProps {
  crumb: string;
  icon: string;
  title: string;
  subtitle: string;
  purple?: boolean;
}

export function PageBanner({ crumb, icon, title, subtitle, purple }: PageBannerProps) {
  return (
    <div className={`page-banner${purple ? ' page-banner-purple' : ''}`}>
      <div className="container">
        <p className="crumb"><Link to="/">Home</Link> <span>/</span> {crumb}</p>
        <div className="page-banner-title">
          <span className="page-banner-icon"><i className={`fa-solid ${icon}`}></i></span>
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Spinner({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="spinner-wrap">
      <div className="spinner"></div>
      <p>{text}</p>
    </div>
  );
}
