import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { img } from '../api';
import type { Brand, Category, Product } from '../types';

export function Stars({ value, count }: { value: number; count?: number | null }) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <i key={i} className={`fa-star ${value >= i - 0.25 ? 'fa-solid' : 'fa-regular'}`}></i>
    );
  }
  return (
    <span className="stars">
      {stars} <span className="rating-num">{Math.round((value || 0) * 10) / 10}{count != null && ` (${count})`}</span>
    </span>
  );
}

export function Price({ product, className = '' }: { product: Product; className?: string }) {
  const hasDiscount = product.priceAfterDiscount && product.priceAfterDiscount < product.price;
  return (
    <span className={`price ${className}`}>
      {hasDiscount ? (
        <>
          <strong>{product.priceAfterDiscount} EGP</strong> <del>{product.price} EGP</del>
        </>
      ) : (
        <strong>{product.price} EGP</strong>
      )}
    </span>
  );
}

export function discountPct(product: Product): number {
  if (product.priceAfterDiscount && product.priceAfterDiscount < product.price) {
    return Math.round((1 - product.priceAfterDiscount / product.price) * 100);
  }
  return 0;
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useStore();
  const nav = useNavigate();
  const pct = discountPct(product);
  const wished = wishlistIds.includes(product._id);

  return (
    <div className="product-card">
      <div className="product-img" onClick={() => nav(`/products/${product._id}`)}>
        {pct > 0 && <span className="badge-discount">-{pct}%</span>}
        <img src={img(product.imageCover)} alt={product.title} loading="lazy" />
        <div className="product-actions">
          <button
            aria-label="Add to wishlist"
            className={wished ? 'active' : ''}
            onClick={(e) => { e.stopPropagation(); toggleWishlist(product._id); }}
          >
            <i className={`fa-heart ${wished ? 'fa-solid' : 'fa-regular'}`}></i>
          </button>
          <button aria-label="Compare" onClick={(e) => e.stopPropagation()}>
            <i className="fa-solid fa-arrows-rotate"></i>
          </button>
          <button aria-label="Quick view" onClick={(e) => { e.stopPropagation(); nav(`/products/${product._id}`); }}>
            <i className="fa-regular fa-eye"></i>
          </button>
        </div>
      </div>
      <div className="product-info">
        <Link to={`/products?category=${product.category?._id}`} className="product-cat">{product.category?.name}</Link>
        <h3><Link to={`/products/${product._id}`}>{product.title}</Link></h3>
        <Stars value={product.ratingsAverage} count={product.ratingsQuantity} />
        <div className="product-foot">
          <Price product={product} />
          <button className="btn-add" aria-label="Add to cart" onClick={() => addToCart(product._id)}>
            <i className="fa-solid fa-plus"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CategoryCard({ category, circle }: { category: Category; circle?: boolean }) {
  return (
    <Link to={`/products?category=${category._id}`} className={circle ? 'cat-circle' : 'cat-card'}>
      <span className={circle ? 'cat-circle-img' : 'cat-card-img'}>
        <img src={img(category.image, 'categories')} alt={category.name} loading="lazy" />
      </span>
      <span className={circle ? 'cat-circle-name' : 'cat-card-name'}>{category.name}</span>
    </Link>
  );
}

export function BrandCard({ brand }: { brand: Brand }) {
  return (
    <Link to={`/products?brand=${brand._id}`} className="brand-card">
      <span className="brand-card-img">
        <img src={img(brand.image, 'brands')} alt={brand.name} loading="lazy" />
      </span>
      <span className="brand-card-name">{brand.name}</span>
    </Link>
  );
}
