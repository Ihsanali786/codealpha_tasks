import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import Spinner from "../components/ui/Spinner";

// Lazy loaded pages
const HomePage          = lazy(() => import("../pages/HomePage"));
const ProductsPage      = lazy(() => import("../pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("../pages/ProductDetailPage"));
const CartPage          = lazy(() => import("../pages/CartPage"));
const CheckoutPage      = lazy(() => import("../pages/CheckoutPage"));
const OrdersPage        = lazy(() => import("../pages/OrdersPage"));
const WishlistPage      = lazy(() => import("../pages/WishlistPage"));
const LoginPage         = lazy(() => import("../pages/LoginPage"));
const RegisterPage      = lazy(() => import("../pages/RegisterPage"));
const ProfilePage       = lazy(() => import("../pages/ProfilePage"));
const AboutPage         = lazy(() => import("../pages/AboutPage.jsx"));
const ContactPage       = lazy(() => import("../pages/ContactPage"));
const NotFoundPage      = lazy(() => import("../pages/NotFoundPage.jsx"));
const AdminDashboard    = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminProducts     = lazy(() => import("../pages/admin/AdminProducts"));
const AdminOrders       = lazy(() => import("../pages/admin/AdminOrders"));
const AdminUsers        = lazy(() => import("../pages/admin/AdminUsers"));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Spinner size="lg" />
  </div>
);

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      {/* Public */}
      <Route path="/"           element={<HomePage />} />
      <Route path="/products"   element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/about"      element={<AboutPage />} />
      <Route path="/contact"    element={<ContactPage />} />
      <Route path="/login"      element={<LoginPage />} />
      <Route path="/register"   element={<RegisterPage />} />

      {/* Protected */}
      <Route path="/cart"     element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
      <Route path="/orders"   element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
      <Route path="/profile"  element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin"          element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/products" element={<ProtectedRoute adminOnly><AdminProducts /></ProtectedRoute>} />
      <Route path="/admin/orders"   element={<ProtectedRoute adminOnly><AdminOrders /></ProtectedRoute>} />
      <Route path="/admin/users"    element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;
