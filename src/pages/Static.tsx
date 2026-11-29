import { Link, useNavigate } from 'react-router-dom';
import { PageBanner } from '../components/layout';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useStore } from '../store';

export function NotFound() {
  const nav = useNavigate();
  return (
    <div className="container section notfound">
      <h1 className="notfound-code">404</h1>
      <h2>Oops! Nothing Here</h2>
      <p>Looks like this page went out of stock! Don't worry, there's plenty more fresh content to explore.</p>
      <div className="notfound-btns">
        <Link to="/" className="btn btn-primary">Go to Homepage</Link>
        <button className="btn btn-outline" onClick={() => nav(-1)}>Go Back</button>
      </div>
      <div className="notfound-popular">
        <h3>Popular Destinations</h3>
        <div>
          <Link to="/products">All Products</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/deals">Today's Deals</Link>
          <Link to="/contact">Contact Us</Link>
        </div>
      </div>
    </div>
  );
}

interface InfoPageProps {
  crumb: string;
  icon: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

function InfoPage({ crumb, icon, title, subtitle, children }: InfoPageProps) {
  return (
    <>
      <PageBanner crumb={crumb} icon={icon} title={title} subtitle={subtitle} />
      <div className="container section info-page card">{children}</div>
    </>
  );
}

export function About() {
  return (
    <InfoPage crumb="About Us" icon="fa-leaf" title="About FreshCart" subtitle="Fresh products, honest prices, fast delivery">
      <h3>Who we are</h3>
      <p>FreshCart started with a simple idea: quality products, from fashion to electronics, delivered to your door without the hassle. We work directly with trusted suppliers and brands so every order arrives fresh, authentic and on time.</p>
      <h3>What we promise</h3>
      <ul className="pd-features">
        <li><i className="fa-solid fa-circle-check"></i> 100% authentic products from verified brands</li>
        <li><i className="fa-solid fa-circle-check"></i> Free shipping on every order over 500 EGP</li>
        <li><i className="fa-solid fa-circle-check"></i> 14-day easy returns, no questions asked</li>
        <li><i className="fa-solid fa-circle-check"></i> Support that actually answers, 24/7</li>
      </ul>
    </InfoPage>
  );
}

export function Contact() {
  const { toast } = useStore();
  const [sent, setSent] = useState(false);
  return (
    <InfoPage crumb="Contact Us" icon="fa-headset" title="Contact Us" subtitle="We usually reply within a few hours">
      <div className="contact-grid">
        <div>
          <h3>Talk to us</h3>
          <p><i className="fa-solid fa-phone"></i> <a href="tel:+18001234567">+1 (800) 123-4567</a></p>
          <p><i className="fa-regular fa-envelope"></i> <a href="mailto:support@freshcart.com">support@freshcart.com</a></p>
          <p><i className="fa-solid fa-location-dot"></i> 123 Commerce Street, New York, NY 10001</p>
          <p><i className="fa-regular fa-clock"></i> Support is available 24/7, including weekends.</p>
        </div>
        {sent ? (
          <div className="empty-state">
            <i className="fa-solid fa-circle-check"></i>
            <h3>Message sent</h3>
            <p>Thanks for reaching out. Our team will get back to you shortly.</p>
          </div>
        ) : (
          <form className="auth-form" onSubmit={(e) => { e.preventDefault(); setSent(true); toast('Your message has been sent'); }}>
            <label>Name<input required placeholder="Your name" /></label>
            <label>Email<input required type="email" placeholder="you@example.com" /></label>
            <label>Message<textarea required rows={4} placeholder="How can we help?" /></label>
            <button className="btn btn-primary">Send Message</button>
          </form>
        )}
      </div>
    </InfoPage>
  );
}

export function Help() {
  const faqs = [
    ['How do I track my order?', 'Sign in and open My Orders from your account menu. Every order shows its current status, and you can also use the Track Order page.'],
    ['What payment methods do you accept?', 'Cash on delivery and secure online card payment. All card payments are processed over an encrypted connection.'],
    ['How long does delivery take?', 'Same-day delivery is available in most areas. Standard delivery takes 2-4 business days depending on your city.'],
    ['Can I return a product?', 'Yes. You have 14 days from delivery to return any item in its original condition for a full refund.'],
    ['Is there a minimum order for free shipping?', 'Orders of 500 EGP or more ship free. Below that, a flat 50 EGP shipping fee applies.'],
  ];
  return (
    <InfoPage crumb="Help Center" icon="fa-circle-question" title="Help Center" subtitle="Answers to the questions we hear most">
      {faqs.map(([q, a]) => (
        <details key={q} className="faq">
          <summary>{q}<i className="fa-solid fa-chevron-down"></i></summary>
          <p>{a}</p>
        </details>
      ))}
    </InfoPage>
  );
}

export function Shipping() {
  return (
    <InfoPage crumb="Shipping Info" icon="fa-truck-fast" title="Shipping Information" subtitle="How and when your order arrives">
      <h3>Delivery options</h3>
      <p><strong>Same-day delivery</strong> is available in most areas for orders placed before noon. <strong>Standard delivery</strong> takes 2-4 business days.</p>
      <h3>Shipping fees</h3>
      <p>Orders of 500 EGP or more ship for free. A flat 50 EGP fee applies to smaller orders.</p>
      <h3>Packaging</h3>
      <p>Every order is packed securely and quality checked before dispatch, so your products arrive exactly as they should.</p>
    </InfoPage>
  );
}

export function Returns() {
  return (
    <InfoPage crumb="Returns & Refunds" icon="fa-rotate-left" title="Returns & Refunds" subtitle="Changed your mind? No problem">
      <h3>14-day returns</h3>
      <p>You can return any item within 14 days of delivery, as long as it's unused and in its original packaging.</p>
      <h3>How refunds work</h3>
      <p>Once we receive your return, refunds are issued to your original payment method within 5-7 business days. Cash-on-delivery orders are refunded via bank transfer or wallet.</p>
      <h3>Start a return</h3>
      <p>Open <Link to="/profile/orders" className="green">My Orders</Link>, pick the order, and contact support with the order number. We'll take it from there.</p>
    </InfoPage>
  );
}

export function TrackOrder() {
  const { user } = useStore();
  return (
    <InfoPage crumb="Track Order" icon="fa-location-crosshairs" title="Track Your Order" subtitle="See exactly where your order is">
      {user ? (
        <p>Head to <Link to="/profile/orders" className="green">My Orders</Link> to see live status for every order, from processing to delivered.</p>
      ) : (
        <p>Sign in to see live tracking for all your orders in one place.</p>
      )}
      <p className="muted">For help with a specific delivery, contact support at <a href="mailto:support@freshcart.com">support@freshcart.com</a> with your order number.</p>
    </InfoPage>
  );
}

export function Privacy() {
  return (
    <InfoPage crumb="Privacy Policy" icon="fa-user-shield" title="Privacy Policy" subtitle="Last updated: January 2026">
      <h3>What we collect</h3>
      <p>Your name, email, phone number and delivery addresses, plus the orders you place. We use this to process orders, deliver them, and support you.</p>
      <h3>What we never do</h3>
      <p>We don't sell your data, and we don't share it with anyone except the delivery and payment providers needed to complete your order.</p>
      <h3>Your choices</h3>
      <p>You can update your details or delete saved addresses anytime from your account. Questions? Email <a href="mailto:support@freshcart.com">support@freshcart.com</a>.</p>
    </InfoPage>
  );
}

export function Terms() {
  return (
    <InfoPage crumb="Terms of Service" icon="fa-file-contract" title="Terms of Service" subtitle="Last updated: January 2026">
      <h3>Using FreshCart</h3>
      <p>By creating an account you agree to provide accurate details and to use the store for personal, lawful purchases only.</p>
      <h3>Orders and pricing</h3>
      <p>Prices are shown in EGP and include applicable taxes unless stated otherwise. We may cancel an order if a product is unavailable or mispriced, with a full refund.</p>
      <h3>Accounts</h3>
      <p>You're responsible for keeping your password private. We may suspend accounts involved in fraud or abuse.</p>
    </InfoPage>
  );
}

export function Cookies() {
  return (
    <InfoPage crumb="Cookie Policy" icon="fa-cookie-bite" title="Cookie Policy" subtitle="Last updated: January 2026">
      <h3>What we use</h3>
      <p>We use a small number of cookies and local storage to keep you signed in, remember your cart, and understand how the store is used.</p>
      <h3>Managing cookies</h3>
      <p>You can clear cookies anytime from your browser settings. Some features, like staying signed in, won't work without them.</p>
    </InfoPage>
  );
}
