import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { ProductCard, CategoryCard, BrandCard } from '../components/product';
import { PageBanner, Spinner } from '../components/layout';
import type { Brand, Category, Product } from '../types';

export function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || 'newest';

  useEffect(() => {
    setLoading(true);
    let query = '?limit=50';
    if (category) query += `&category[in]=${category}`;
    if (brand) query += `&brand=${brand}`;
    Promise.all([api.products(query + '&page=1'), api.products(query + '&page=2').catch((): { data: Product[] } => ({ data: [] }))])
      .then(([a, b]) => setProducts([...(a.data || []), ...(b.data || [])]))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, brand]);

  const filtered = useMemo(() => {
    let list = [...products];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q) ||
        p.brand?.name?.toLowerCase().includes(q)
      );
    }
    if (sort === 'price-low') list.sort((a, b) => (a.priceAfterDiscount || a.price) - (b.priceAfterDiscount || b.price));
    else if (sort === 'price-high') list.sort((a, b) => (b.priceAfterDiscount || b.price) - (a.priceAfterDiscount || a.price));
    else if (sort === 'rating') list.sort((a, b) => b.ratingsAverage - a.ratingsAverage);
    return list;
  }, [products, search, sort]);

  return (
    <>
      <PageBanner crumb="All Products" icon="fa-box-open" title="All Products" subtitle="Explore our complete product collection" />
      <div className="container section">
        <div className="products-toolbar">
          <p className="showing">Showing {filtered.length} products{search && <> for "<strong>{search}</strong>"</>}</p>
          <select
            className="sort-select"
            value={sort}
            onChange={(e) => {
              const next = Object.fromEntries(params);
              if (e.target.value === 'newest') delete next.sort; else next.sort = e.target.value;
              setParams(next);
            }}
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
        {loading ? <Spinner text="Loading products..." /> : filtered.length === 0 ? (
          <div className="empty-state">
            <i className="fa-solid fa-magnifying-glass"></i>
            <h3>No products found</h3>
            <p>Try a different search or browse the full collection.</p>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </>
  );
}

export function Deals() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api.products('?limit=50&page=1'), api.products('?limit=50&page=2').catch((): { data: Product[] } => ({ data: [] }))])
      .then(([a, b]) => [...(a.data || []), ...(b.data || [])].filter((p) => p.priceAfterDiscount && p.priceAfterDiscount < p.price))
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  return (
    <>
      <PageBanner crumb="Today's Deals" icon="fa-fire" title="Today's Deals" subtitle="Limited-time offers on your favorite products" />
      <div className="container section">
        <p className="showing">{products.length} deals right now</p>
        {loading ? <Spinner text="Loading deals..." /> : (
          <div className="product-grid">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </div>
    </>
  );
}

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.categories().then((r) => setCategories(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <>
      <PageBanner crumb="Categories" icon="fa-layer-group" title="All Categories" subtitle="Browse our wide range of product categories" />
      <div className="container section">
        {loading ? <Spinner text="Loading categories..." /> : (
          <div className="cat-cards-grid">
            {categories.map((c) => <CategoryCard key={c._id} category={c} />)}
          </div>
        )}
      </div>
    </>
  );
}

export function Brands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.brands().then((r) => setBrands(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <>
      <PageBanner purple crumb="Brands" icon="fa-tags" title="Top Brands" subtitle="Shop from your favorite brands" />
      <div className="container section">
        {loading ? <Spinner text="Loading brands..." /> : (
          <div className="brand-grid">
            {brands.map((b) => <BrandCard key={b._id} brand={b} />)}
          </div>
        )}
      </div>
    </>
  );
}
