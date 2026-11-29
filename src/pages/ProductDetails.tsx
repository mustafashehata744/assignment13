import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage, img } from '../api';
import { Stars, ProductCard } from '../components/product';
import { Spinner } from '../components/layout';
import { useStore } from '../store';
import type { Product } from '../types';

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { user, addToCart, toggleWishlist, wishlistIds, refreshCart, toast } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState<'details' | 'reviews' | 'shipping'>('details');

  useEffect(() => {
    if (!id) return;
    setLoading(true); setNotFound(false); setQty(1); setActiveImg(0); setTab('details');
    api.product(id)
      .then((r) => {
        const p = r.data;
        setProduct(p);
        api.products(`?limit=12&category[in]=${p.category?._id}`)
          .then((rel) => setRelated((rel.data || []).filter((x) => x._id !== p._id).slice(0, 8)))
          .catch(() => {});
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.imageCover, ...(product.images || [])];
    return [...new Set(list)].map((s) => img(s));
  }, [product]);

  if (loading) return <div className="container section"><Spinner text="Loading product..." /></div>;
  if (notFound || !product) return (
    <div className="container section">
      <div className="empty-state">
        <i className="fa-solid fa-box-open"></i>
        <h3>Product not found</h3>
        <p>This product may have been removed or the link is wrong.</p>
        <Link to="/products" className="btn btn-primary">Back to Products</Link>
      </div>
    </div>
  );

  const hasDiscount = product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  const unitPrice = product.priceAfterDiscount && product.priceAfterDiscount < product.price
    ? product.priceAfterDiscount
    : product.price;
  const wished = wishlistIds.includes(product._id);
  const inStock = product.quantity > 0;

  const buyNow = async () => {
    const ok = await addToCart(product._id);
    if (ok && user) nav('/cart');
    else if (!user) nav('/login');
  };

  return (
    <>
      <div className="container">
        <nav className="breadcrumb">
          <Link to="/"><i className="fa-solid fa-house"></i> Home</Link>
          <i className="fa-solid fa-chevron-right"></i>
          <Link to={`/products?category=${product.category?._id}`}>{product.category?.name}</Link>
          {product.subcategory?.[0] && (<>
            <i className="fa-solid fa-chevron-right"></i>
            <Link to={`/products?category=${product.category?._id}`}>{product.subcategory[0].name}</Link>
          </>)}
          <i className="fa-solid fa-chevron-right"></i>
          <span>{product.title}</span>
        </nav>
      </div>

      <div className="container pd-layout">
        <div className="pd-gallery">
          <div className="pd-main-img">
            <img src={images[activeImg]} alt={product.title} />
          </div>
          {images.length > 1 && (
            <div className="pd-thumbs">
              {images.map((src, i) => (
                <button key={i} className={i === activeImg ? 'active' : ''} onClick={() => setActiveImg(i)}>
                  <img src={src} alt={`${product.title} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pd-info">
          <div className="pd-pills">
            <Link to={`/products?category=${product.category?._id}`} className="pill pill-green">{product.category?.name}</Link>
            {product.brand && <Link to={`/products?brand=${product.brand._id}`} className="pill pill-gray">{product.brand.name}</Link>}
          </div>
          <h1>{product.title}</h1>
          <div className="pd-rating">
            <Stars value={product.ratingsAverage} />
            <span>({product.ratingsQuantity} reviews)</span>
          </div>
          <div className="pd-price">
            {hasDiscount ? (<><strong>{product.priceAfterDiscount} EGP</strong> <del>{product.price} EGP</del></>) : <strong>{product.price} EGP</strong>}
          </div>
          <p className={`pd-stock ${inStock ? 'in' : 'out'}`}>
            <i className="fa-solid fa-circle"></i> {inStock ? 'In Stock' : 'Out of Stock'}
          </p>
          <p className="pd-desc">{product.description}</p>

          <div className="pd-qty-row">
            <div>
              <label>Quantity</label>
              <div className="qty-stepper">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity"><i className="fa-solid fa-minus"></i></button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(product.quantity, qty + 1))} aria-label="Increase quantity"><i className="fa-solid fa-plus"></i></button>
              </div>
            </div>
            <span className="pd-available">{product.quantity} available</span>
          </div>

          <div className="pd-total">
            <span>Total Price:</span>
            <strong>{(unitPrice * qty).toFixed(2)} EGP</strong>
          </div>

          <div className="pd-cta">
            <button className="btn btn-primary" disabled={!inStock} onClick={async () => {
              const ok = await addToCart(product._id);
              if (ok && qty > 1) {
                try { await api.updateCart(product._id, qty); await refreshCart(); } catch (e) { toast(errorMessage(e), 'error'); }
              }
            }}>
              <i className="fa-solid fa-cart-shopping"></i> Add to Cart
            </button>
            <button className="btn btn-dark" disabled={!inStock} onClick={buyNow}>Buy Now</button>
          </div>
          <button className={`linklike pd-wish ${wished ? 'active' : ''}`} onClick={() => toggleWishlist(product._id)}>
            <i className={`fa-heart ${wished ? 'fa-solid' : 'fa-regular'}`}></i> {wished ? 'Saved to Wishlist' : 'Add to Wishlist'}
          </button>

          <div className="pd-perks">
            <div><i className="fa-solid fa-truck-fast"></i><strong>Free Delivery</strong><small>Orders over 500 EGP</small></div>
            <div><i className="fa-solid fa-rotate-left"></i><strong>30 Days Return</strong><small>Money back</small></div>
            <div><i className="fa-solid fa-shield-halved"></i><strong>Secure Payment</strong><small>100% Protected</small></div>
          </div>
        </div>
      </div>

      <div className="container pd-tabs-wrap">
        <div className="pd-tabs">
          <button className={tab === 'details' ? 'active' : ''} onClick={() => setTab('details')}>Product Details</button>
          <button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>Reviews ({product.ratingsQuantity})</button>
          <button className={tab === 'shipping' ? 'active' : ''} onClick={() => setTab('shipping')}>Shipping &amp; Returns</button>
        </div>
        {tab === 'details' && (
          <div className="pd-tab-body">
            <h3>About this Product</h3>
            <p className="pd-desc">{product.description}</p>
            <div className="pd-facts">
              <div><span>Category</span><strong>{product.category?.name}</strong></div>
              <div><span>Subcategory</span><strong>{product.subcategory?.[0]?.name || '—'}</strong></div>
              <div><span>Brand</span><strong>{product.brand?.name || '—'}</strong></div>
              <div><span>Items Sold</span><strong>{product.sold}+ sold</strong></div>
            </div>
            <h3>Key Features</h3>
            <ul className="pd-features">
              <li><i className="fa-solid fa-circle-check"></i> Premium Quality Product</li>
              <li><i className="fa-solid fa-circle-check"></i> 100% Authentic Guarantee</li>
              <li><i className="fa-solid fa-circle-check"></i> Fast &amp; Secure Packaging</li>
              <li><i className="fa-solid fa-circle-check"></i> Quality Tested</li>
            </ul>
          </div>
        )}
        {tab === 'reviews' && (
          <div className="pd-tab-body">
            <div className="reviews-summary">
              <div className="reviews-score">
                <strong>{Math.round((product.ratingsAverage || 0) * 10) / 10}</strong>
                <Stars value={product.ratingsAverage} />
                <p>{product.ratingsQuantity} verified reviews</p>
              </div>
              <div className="reviews-note">
                <h3>Customer Reviews</h3>
                <p>Shoppers rate this product {Math.round((product.ratingsAverage || 0) * 10) / 10} out of 5 based on {product.ratingsQuantity} verified purchases. Most mentions highlight quality, packaging and delivery speed.</p>
              </div>
            </div>
          </div>
        )}
        {tab === 'shipping' && (
          <div className="pd-tab-body">
            <h3>Shipping &amp; Returns</h3>
            <ul className="pd-features">
              <li><i className="fa-solid fa-truck-fast"></i> Free shipping on orders over 500 EGP, otherwise a 50 EGP flat rate applies.</li>
              <li><i className="fa-solid fa-clock"></i> Same-day delivery available in most areas, standard delivery in 2-4 business days.</li>
              <li><i className="fa-solid fa-rotate-left"></i> Easy returns within 14 days of delivery for a full refund.</li>
              <li><i className="fa-solid fa-shield-halved"></i> Every order is packed securely and quality checked before dispatch.</li>
            </ul>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div className="container section">
          <div className="section-head"><h2>You May Also Like</h2></div>
          <div className="product-grid product-grid-4">
            {related.slice(0, 4).map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </>
  );
}
