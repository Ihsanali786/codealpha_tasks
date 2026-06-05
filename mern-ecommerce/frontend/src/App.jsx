import { useEffect, useRef } from "react";
import { Routes, Route, useLocation, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { lazy, Suspense } from "react";

// Layout
import Navbar    from "./components/layout/Navbar";
import Footer    from "./components/layout/Footer";
import CartDrawer from "./components/cart/CartDrawer";
import ParticleBackground from "./components/common/ParticleBackground";

// Auth guard
import ProtectedRoute from "./components/common/ProtectedRoute";

// Spinner
import Spinner from "./components/ui/Spinner";

// Icons
import {
  FiZap, FiGrid, FiShoppingCart, FiUsers,
  FiPackage, FiArrowLeft, FiSettings,
} from "react-icons/fi";

// ── Lazy Pages ──────────────────────────────────────────────────────────────
const HomePage          = lazy(() => import("./pages/HomePage"));
const ProductsPage      = lazy(() => import("./pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const CartPage          = lazy(() => import("./pages/CartPage"));
const CheckoutPage      = lazy(() => import("./pages/CheckoutPage"));
const OrdersPage        = lazy(() => import("./pages/OrdersPage"));
const WishlistPage      = lazy(() => import("./pages/WishlistPage"));
const LoginPage         = lazy(() => import("./pages/LoginPage"));
const RegisterPage      = lazy(() => import("./pages/RegisterPage"));
const ProfilePage       = lazy(() => import("./pages/ProfilePage"));
const AboutPage         = lazy(() => import("./pages/AboutPage"));
const ContactPage       = lazy(() => import("./pages/ContactPage"));
const NotFoundPage      = lazy(() => import("./pages/NotFoundPage"));

// Admin pages
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProducts  = lazy(() => import("./pages/admin/AdminProducts"));
const AdminOrders    = lazy(() => import("./pages/admin/AdminOrders"));
const AdminUsers     = lazy(() => import("./pages/admin/AdminUsers"));

// ── Route Lists ─────────────────────────────────────────────────────────────
const ADMIN_BASE   = "/admin";
const ADMIN_ROUTES = ["/admin", "/admin/products", "/admin/orders", "/admin/users"];
const NO_PARTICLE  = [...ADMIN_ROUTES, "/checkout", "/login", "/register"];

// ── Page variants for AnimatePresence ───────────────────────────────────────
const pageVariants = {
  initial:  { opacity: 0, y: 16, filter: "blur(6px)" },
  animate:  { opacity: 1, y: 0,  filter: "blur(0px)" },
  exit:     { opacity: 0, y: -8, filter: "blur(3px)" },
};
const pageTransition = {
  duration: 0.38,
  ease: [0.25, 0.46, 0.45, 0.94],
};

// ── Loading Screen ───────────────────────────────────────────────────────────
const PageLoader = () => (
  <div
    className="min-h-screen flex flex-col items-center justify-center gap-4"
    style={{ background: "var(--color-bg)" }}
  >
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
      className="w-12 h-12 rounded-full"
      style={{
        border: "2px solid var(--color-border)",
        borderTopColor: "var(--color-cyan)",
        boxShadow: "0 0 20px var(--color-cyan-dim)",
      }}
    />
    <motion.p
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity }}
      className="text-xs tracking-widest uppercase"
      style={{ color: "var(--color-text-dim)", fontFamily: "var(--font-display)" }}
    >
      Loading
    </motion.p>
  </div>
);

// ── ScrollToTop ──────────────────────────────────────────────────────────────
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

// ── Admin Sidebar ────────────────────────────────────────────────────────────
const ADMIN_NAV = [
  { to: "/admin",          icon: FiGrid,         label: "Dashboard"  },
  { to: "/admin/products", icon: FiPackage,       label: "Products"   },
  { to: "/admin/orders",   icon: FiShoppingCart,  label: "Orders"     },
  { to: "/admin/users",    icon: FiUsers,         label: "Users"      },
];

const AdminSidebar = ({ currentPath }) => (
  <aside
    className="hidden lg:flex flex-col w-56 flex-shrink-0 h-screen sticky top-0"
    style={{
      background: "var(--color-surface)",
      borderRight: "1px solid var(--color-border)",
    }}
  >
    {/* Logo */}
    <div
      className="px-5 py-5 border-b"
      style={{ borderColor: "var(--color-border)" }}
    >
      <Link to="/" className="flex items-center gap-2 group">
        <motion.div
          whileHover={{ rotate: 180, scale: 1.1 }}
          transition={{ duration: 0.4 }}
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))",
          }}
        >
          <FiZap size={15} color="#03030a" />
        </motion.div>
        <span
          className="text-base font-black"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
        >
          NEXUS
          <span style={{ color: "var(--color-cyan)" }}>.</span>
        </span>
      </Link>
      <p
        className="text-xs mt-1.5 ml-10"
        style={{ color: "var(--color-text-dim)", fontFamily: "var(--font-display)" }}
      >
        Admin Panel
      </p>
    </div>

    {/* Nav */}
    <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
      {ADMIN_NAV.map((item) => {
        const isActive =
          item.to === "/admin"
            ? currentPath === "/admin"
            : currentPath.startsWith(item.to);

        return (
          <Link
            key={item.to}
            to={item.to}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group"
            style={{
              background: isActive ? "var(--color-cyan-dim)" : "transparent",
              color: isActive ? "var(--color-cyan)" : "var(--color-text-muted)",
              border: isActive
                ? "1px solid var(--color-border-hover)"
                : "1px solid transparent",
              fontFamily: "var(--font-display)",
              fontWeight: isActive ? "700" : "500",
            }}
          >
            <item.icon
              size={16}
              style={{
                color: isActive ? "var(--color-cyan)" : "var(--color-text-dim)",
                transition: "color 0.2s",
              }}
            />
            {item.label}
            {isActive && (
              <motion.div
                layoutId="admin-active-pill"
                className="ml-auto w-1.5 h-1.5 rounded-full"
                style={{ background: "var(--color-cyan)" }}
              />
            )}
          </Link>
        );
      })}
    </nav>

    {/* Bottom: back to store */}
    <div
      className="p-3 border-t"
      style={{ borderColor: "var(--color-border)" }}
    >
      <Link
        to="/"
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200"
        style={{ color: "var(--color-text-dim)", fontFamily: "var(--font-display)" }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "var(--color-surface-2)";
          e.currentTarget.style.color = "var(--color-text)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = "var(--color-text-dim)";
        }}
      >
        <FiArrowLeft size={15} />
        Back to Store
      </Link>
    </div>
  </aside>
);

// ── Admin Mobile Header ──────────────────────────────────────────────────────
const AdminMobileHeader = ({ currentPath }) => (
  <div
    className="lg:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-40"
    style={{
      background: "var(--color-surface)",
      borderBottom: "1px solid var(--color-border)",
    }}
  >
    <Link to="/" className="flex items-center gap-2">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))",
        }}
      >
        <FiZap size={13} color="#03030a" />
      </div>
      <span
        className="text-sm font-black"
        style={{ fontFamily: "var(--font-display)" }}
      >
        NEXUS<span style={{ color: "var(--color-cyan)" }}>.</span>
        <span
          className="font-normal ml-2 text-xs"
          style={{ color: "var(--color-text-muted)" }}
        >
          Admin
        </span>
      </span>
    </Link>
    <div className="flex items-center gap-1 overflow-x-auto">
      {ADMIN_NAV.map((item) => {
        const isActive =
          item.to === "/admin"
            ? currentPath === "/admin"
            : currentPath.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex-shrink-0"
            style={{
              background: isActive ? "var(--color-cyan-dim)" : "transparent",
              color: isActive ? "var(--color-cyan)" : "var(--color-text-muted)",
              fontFamily: "var(--font-display)",
            }}
          >
            <item.icon size={13} />
            <span className="hidden sm:block">{item.label}</span>
          </Link>
        );
      })}
    </div>
  </div>
);

// ── Admin Layout ─────────────────────────────────────────────────────────────
const AdminLayout = ({ children }) => {
  const { pathname } = useLocation();

  return (
    <div
      className="flex min-h-screen"
      style={{ background: "var(--color-bg)" }}
    >
      {/* Subtle grid background */}
      <div
        className="fixed inset-0 pointer-events-none grid-bg-fine"
        style={{ zIndex: 0, opacity: 0.5 }}
      />

      <AdminSidebar currentPath={pathname} />

      <div className="flex-1 flex flex-col min-h-screen relative z-10">
        <AdminMobileHeader currentPath={pathname} />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={pageTransition}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

// ── Store Layout ─────────────────────────────────────────────────────────────
const StoreLayout = ({ children, showParticles }) => (
  <div className="flex flex-col min-h-screen relative">
    {/* Particle background */}
    {showParticles && <ParticleBackground density={65} speed={0.28} opacity={0.5} />}

    {/* Ambient orbs */}
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {/* Top-left cyan orb */}
      <div
        className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full animate-orb"
        style={{
          background: "radial-gradient(circle, rgba(99,231,255,0.06) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      {/* Bottom-right violet orb */}
      <div
        className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full animate-orb"
        style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)",
          filter: "blur(40px)",
          animationDelay: "2s",
        }}
      />
      {/* Center subtle glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full"
        style={{
          background: "radial-gradient(ellipse, rgba(99,231,255,0.025) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />
    </div>

    {/* Grid overlay */}
    <div
      className="fixed inset-0 pointer-events-none grid-bg"
      style={{ zIndex: 0, opacity: 0.6 }}
    />

    {/* Content */}
    <div className="relative z-10 flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {children}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  </div>
);

// ── Animated Route Wrapper ───────────────────────────────────────────────────
const AnimatedRoute = ({ children }) => {
  const { pathname } = useLocation();
  return (
    <motion.div
      key={pathname}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
    >
      {children}
    </motion.div>
  );
};

// ── Main App ─────────────────────────────────────────────────────────────────
const App = () => {
  const location = useLocation();
  const isAdmin = ADMIN_ROUTES.some((r) => location.pathname.startsWith(ADMIN_BASE));
  const showParticles = !NO_PARTICLE.some((r) => location.pathname === r || location.pathname.startsWith(r + "/"));

  return (
    <>
      <ScrollToTop />

      {/* ── Toast Notifications ── */}
      <Toaster
        position="top-right"
        gutter={10}
        containerStyle={{ top: 72 }}
        toastOptions={{
          duration: 3500,
          style: {
            background: "var(--color-surface-2)",
            color: "var(--color-text)",
            border: "1px solid var(--color-border)",
            borderRadius: "0.875rem",
            fontFamily: "var(--font-body)",
            fontSize: "0.85rem",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 30px var(--color-cyan-dim)",
            backdropFilter: "blur(20px)",
            maxWidth: "340px",
          },
          success: {
            iconTheme: { primary: "var(--color-emerald)", secondary: "var(--color-bg)" },
          },
          error: {
            iconTheme: { primary: "var(--color-rose)", secondary: "var(--color-bg)" },
            style: {
              background: "var(--color-surface-2)",
              color: "var(--color-text)",
              border: "1px solid var(--color-rose-dim)",
            },
          },
          loading: {
            iconTheme: { primary: "var(--color-cyan)", secondary: "var(--color-bg)" },
          },
        }}
      />

      {/* ── Cart Drawer (always mounted) ── */}
      <CartDrawer />

      {/* ── Route Rendering ── */}
      {isAdmin ? (
        <AdminLayout>
          <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
              <Route path="/admin"          element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/products" element={<ProtectedRoute adminOnly><AdminProducts /></ProtectedRoute>} />
              <Route path="/admin/orders"   element={<ProtectedRoute adminOnly><AdminOrders /></ProtectedRoute>} />
              <Route path="/admin/users"    element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
            </Routes>
          </Suspense>
        </AdminLayout>
      ) : (
        <StoreLayout showParticles={showParticles}>
          <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
              {/* ── Public ── */}
              <Route path="/"           element={<AnimatedRoute><HomePage /></AnimatedRoute>} />
              <Route path="/products"   element={<AnimatedRoute><ProductsPage /></AnimatedRoute>} />
              <Route path="/products/:id" element={<AnimatedRoute><ProductDetailPage /></AnimatedRoute>} />
              <Route path="/about"      element={<AnimatedRoute><AboutPage /></AnimatedRoute>} />
              <Route path="/contact"    element={<AnimatedRoute><ContactPage /></AnimatedRoute>} />
              <Route path="/login"      element={<AnimatedRoute><LoginPage /></AnimatedRoute>} />
              <Route path="/register"   element={<AnimatedRoute><RegisterPage /></AnimatedRoute>} />

              {/* ── Protected ── */}
              <Route path="/cart"     element={<ProtectedRoute><AnimatedRoute><CartPage /></AnimatedRoute></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><AnimatedRoute><CheckoutPage /></AnimatedRoute></ProtectedRoute>} />
              <Route path="/orders"   element={<ProtectedRoute><AnimatedRoute><OrdersPage /></AnimatedRoute></ProtectedRoute>} />
              <Route path="/wishlist" element={<ProtectedRoute><AnimatedRoute><WishlistPage /></AnimatedRoute></ProtectedRoute>} />
              <Route path="/profile"  element={<ProtectedRoute><AnimatedRoute><ProfilePage /></AnimatedRoute></ProtectedRoute>} />

              {/* ── 404 ── */}
              <Route path="*" element={<AnimatedRoute><NotFoundPage /></AnimatedRoute>} />
            </Routes>
          </Suspense>
        </StoreLayout>
      )}
    </>
  );
};

export default App;