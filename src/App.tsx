import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { StoreProvider } from './store';
import { TopBar, Header, Footer } from './components/layout';
import Home from './pages/Home';
import { Products, Categories, Brands, Deals } from './pages/Catalog';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import { Login, Signup, ForgotPassword } from './pages/Auth';
import { Wishlist, Profile, Orders } from './pages/Account';
import { NotFound, About, Contact, Help, Shipping, Returns, TrackOrder, Privacy, Terms, Cookies } from './pages/Static';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname, search]);
  return null;
}

function RegisterRedirect() {
  return <Navigate to="/signup" replace />;
}

function CategoryRedirect() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/products?category=${id}`} replace />;
}

function Shell() {
  return (
    <>
      <TopBar />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/:id" element={<CategoryRedirect />} />
          <Route path="/categories/:id/:subId" element={<CategoryRedirect />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/deals" element={<Deals />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/register" element={<RegisterRedirect />} />
          <Route path="/forget-password" element={<ForgotPassword />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/orders" element={<Orders />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/help" element={<Help />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="/delivery" element={<Shipping />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/assignment13">
      <StoreProvider>
        <ScrollToTop />
        <Shell />
      </StoreProvider>
    </BrowserRouter>
  );
}
