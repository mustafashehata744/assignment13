import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { ProductCard, CategoryCard } from '../components/product';
import { Spinner } from '../components/layout';
import { useStore } from '../store';
import type { Category, Product } from '../types';

const slides = [
  {
    title: 'Fresh Products Delivered to your Door',
    sub: 'Get 20% off your first order',
    primary: { label: 'Shop Now', to: '/products' },
    secondary: { label: 'View Deals', to: '/deals' },
  },
  {
    title: 'Premium Quality Guaranteed',
    sub: 'Fresh from farm to your table',
    primary: { label: 'Shop Now', to: '/products' },
    secondary: { label: 'Learn More', to: '/about' },
  },
  {
    title: 'Fast & Free Delivery',
    sub: 'Same day delivery available',
    primary: { label: 'Order Now', to: '/products' },
    secondary: { label: 'Delivery Info', to: '/shipping' },
  },
];

const heroFeatures = [
  { icon: 'fa-truck-fast', color: 'blue', title: 'Free Shipping', text: 'On orders over 500 EGP' },
  { icon: 'fa-shield-halved', color: 'green', title: 'Secure Payment', text: '100% secure transactions' },
  { icon: 'fa-rotate-left', color: 'orange', title: 'Easy Returns', text: '14-day return policy' },
  { icon: 'fa-headset', color: 'purple', title: '24/7 Support', text: 'Dedicated support team' },
];

function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="hero">
      {slides.map((slide, idx) => (
        <div key={idx} className={`hero-slide${idx === i ? ' active' : ''}`}>
          <h2>{slide.title}</h2>
          <p>{slide.sub}</p>
          <div className="hero-btns">
            <Link to={slide.primary.to} className="btn btn-white">{slide.primary.label}</Link>
            <Link to={slide.secondary.to} className="btn btn-outline-white">{slide.secondary.label}</Link>
          </div>
        </div>
      ))}
      <button className="hero-arrow left" onClick={() => setI((i - 1 + slides.length) % slides.length)} aria-label="Previous slide">
        <i className="fa-solid fa-chevron-left"></i>
      </button>
      <button className="hero-arrow right" onClick={() => setI((i + 1) % slides.length)} aria-label="Next slide">
        <i className="fa-solid fa-chevron-right"></i>
      </button>
      <div className="hero-dots">
        {slides.map((_, idx) => (
          <button key={idx} className={idx === i ? 'active' : ''} onClick={() => setI(idx)} aria-label={`Go to slide ${idx + 1}`}></button>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [subEmail, setSubEmail] = useState('');
  const [subDone, setSubDone] = useState(false);
  const { toast } = useStore();

  useEffect(() => {
    Promise.all([api.products('?limit=40'), api.categories()])
      .then(([p, c]) => { setProducts(p.data || []); setCategories(c.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const subscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!subEmail.includes('@')) { toast('Please enter a valid email address', 'error'); return; }
    setSubDone(true);
    toast('Thanks for subscribing!');
  };

  return (
    <>
      <HeroSlider />

      <section className="container hero-features">
        {heroFeatures.map((f) => (
          <div key={f.title} className="feature-card">
            <span className={`feature-icon fc-${f.color}`}><i className={`fa-solid ${f.icon}`}></i></span>
            <div><h3>{f.title}</h3><p>{f.text}</p></div>
          </div>
        ))}
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Shop By Category</h2>
          <Link to="/categories" className="view-all">View All Categories <i className="fa-solid fa-arrow-right"></i></Link>
        </div>
        <div className="cat-grid">
          {categories.map((c) => <CategoryCard key={c._id} category={c} circle />)}
        </div>
      </section>

      <section className="container promo-grid">
        <div className="promo-card promo-green">
          <span className="promo-tag"><i className="fa-solid fa-fire"></i> Deal of the Day</span>
          <h3>Fresh Organic Fruits</h3>
          <p>Get up to 40% off on selected organic fruits</p>
          <div className="promo-offer"><strong>40% OFF</strong> <span>Use code: <b>ORGANIC40</b></span></div>
          <Link to="/deals" className="btn btn-white">Shop Now <i className="fa-solid fa-arrow-right"></i></Link>
        </div>
        <div className="promo-card promo-orange">
          <span className="promo-tag"><i className="fa-solid fa-sparkles"></i> New Arrivals</span>
          <h3>Exotic Vegetables</h3>
          <p>Discover our latest collection of premium vegetables</p>
          <div className="promo-offer"><strong>25% OFF</strong> <span>Use code: <b>FRESH25</b></span></div>
          <Link to="/products?sort=newest" className="btn btn-white">Explore Now <i className="fa-solid fa-arrow-right"></i></Link>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Featured Products</h2>
          <Link to="/products" className="view-all">View All <i className="fa-solid fa-arrow-right"></i></Link>
        </div>
        {loading ? <Spinner text="Loading products..." /> : (
          <div className="product-grid">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      <section className="container newsletter-section">
        <div className="newsletter-card">
          <div className="newsletter-left">
            <span className="newsletter-icon"><i className="fa-solid fa-envelope"></i></span>
            <div>
              <p className="newsletter-kicker">NEWSLETTER</p>
              <p className="newsletter-sub">50,000+ subscribers</p>
            </div>
          </div>
          <h2>Get the Freshest Updates <span>Delivered Free</span></h2>
          <p className="newsletter-desc">Weekly recipes, seasonal offers &amp; exclusive member perks.</p>
          <div className="newsletter-pills">
            <span><i className="fa-solid fa-leaf"></i> Fresh Picks Weekly</span>
            <span><i className="fa-solid fa-truck"></i> Free Delivery Codes</span>
            <span><i className="fa-solid fa-tag"></i> Members-Only Deals</span>
          </div>
          {subDone ? (
            <p className="newsletter-done"><i className="fa-solid fa-circle-check"></i> You're subscribed! Watch your inbox for fresh deals.</p>
          ) : (
            <form className="newsletter-form" onSubmit={subscribe}>
              <input type="email" placeholder="you@example.com" value={subEmail} onChange={(e) => setSubEmail(e.target.value)} />
              <button className="btn btn-primary" type="submit">Subscribe <i className="fa-solid fa-arrow-right"></i></button>
            </form>
          )}
          <p className="newsletter-note"><i className="fa-solid fa-sparkles"></i> Unsubscribe anytime. No spam, ever.</p>
        </div>
        <div className="app-card">
          <span className="promo-tag"><i className="fa-solid fa-mobile-screen"></i> MOBILE APP</span>
          <h3>Shop Faster on Our App</h3>
          <p>Get app-exclusive deals &amp; 15% off your first order.</p>
          <div className="store-btn"><i className="fa-brands fa-apple"></i> <div><small>DOWNLOAD ON</small><strong>App Store</strong></div></div>
          <div className="store-btn"><i className="fa-brands fa-google-play"></i> <div><small>GET IT ON</small><strong>Google Play</strong></div></div>
          <p className="app-rating"><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star"></i><i className="fa-solid fa-star-half-stroke"></i> 4.9 · 100K+ downloads</p>
        </div>
      </section>
    </>
  );
}
