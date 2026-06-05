import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import {
  FiSearch, FiShoppingCart, FiHeart, FiMenu, FiX,
  FiLogOut, FiSettings, FiPackage, FiChevronDown,
  FiZap, FiUser,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useDebounce } from "../../hooks/useDebounce";
import { productAPI } from "../../services/api";

const NAV_LINKS = [
  { label: "Shop",    to: "/products" },
  { label: "About",  to: "/about"    },
  { label: "Contact", to: "/contact" },
];

// Dropdown menu item
const DropdownLink = ({ to, icon: Icon, label, danger = false, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg transition-all duration-150 group"
    style={{ color: danger ? "var(--color-rose)" : "var(--color-text-muted)" }}
    onMouseEnter={(e) => {
      e.currentTarget.style.background = danger
        ? "var(--color-rose-dim)"
        : "var(--color-surface-2)";
      e.currentTarget.style.color = danger ? "var(--color-rose)" : "var(--color-text)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background = "transparent";
      e.currentTarget.style.color = danger ? "var(--color-rose)" : "var(--color-text-muted)";
    }}
  >
    <Icon size={14} />
    {label}
  </Link>
);

const Navbar = () => {
  const { user, logout } = useAuth();
  const { itemCount, setIsOpen: openCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const { scrollY } = useScroll();

  const [scrolled,      setScrolled]      = useState(false);
  const [hidden,        setHidden]        = useState(false);
  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [userDropdown,  setUserDropdown]  = useState(false);
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [searchQuery,   setSearchQuery]   = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 350);
  const searchRef   = useRef(null);
  const dropdownRef = useRef(null);
  const lastScrollY = useRef(0);

  // Hide navbar on scroll down, show on scroll up
  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 30);
    if (latest > lastScrollY.current && latest > 100) {
      setHidden(true);
    } else {
      setHidden(false);
    }
    lastScrollY.current = latest;
  });

  // Close everything on route change
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setUserDropdown(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  // Live search
  useEffect(() => {
    if (debouncedSearch.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    productAPI.getAll({ search: debouncedSearch, limit: 5 })
      .then(({ data }) => setSearchResults(data.products || []))
      .catch(() => setSearchResults([]))
      .finally(() => setSearchLoading(false));
  }, [debouncedSearch]);

  // Click outside to close search & dropdown
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
        setSearchQuery("");
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    setUserDropdown(false);
    await logout();
    navigate("/");
  };

  const handleSearchSubmit = () => {
    if (!searchQuery.trim()) return;
    navigate("/products?search=" + encodeURIComponent(searchQuery.trim()));
    setSearchOpen(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  return (
    <>
      {/* ── Main Navbar ─────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? -90 : 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: scrolled
            ? "rgba(3, 3, 10, 0.88)"
            : "transparent",
          backdropFilter: scrolled ? "blur(28px) saturate(180%)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(28px) saturate(180%)" : "none",
          borderBottom: scrolled
            ? "1px solid var(--color-border)"
            : "1px solid transparent",
          transition: "background 0.5s ease, border-color 0.5s ease, backdrop-filter 0.5s ease",
        }}
      >
        {/* Top glow line when scrolled */}
        <AnimatePresence>
          {scrolled && (
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              exit={{ scaleX: 0, opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute top-0 left-0 right-0 h-px"
              style={{
                background: "linear-gradient(90deg, transparent, var(--color-cyan), transparent)",
                transformOrigin: "center",
              }}
            />
          )}
        </AnimatePresence>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center h-16 gap-4">

            {/* ── Logo ── */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <motion.div
                whileHover={{ rotate: 180, scale: 1.1 }}
                transition={{ duration: 0.4, ease: "backOut" }}
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))",
                  boxShadow: "0 0 20px var(--color-cyan-dim)",
                }}
              >
                <FiZap size={15} color="#03030a" />
              </motion.div>
              <span
                className="text-lg font-black"
                style={{
                  fontFamily: "var(--font-display)",
                  letterSpacing: "-0.04em",
                }}
              >
                NEXUS
                <span style={{ color: "var(--color-cyan)" }}>.</span>
              </span>
            </Link>

            {/* ── Desktop Nav Links ── */}
            <nav className="hidden md:flex items-center gap-1 ml-4">
              {NAV_LINKS.map((link) => {
                const isActive = location.pathname === link.to ||
                  (link.to !== "/" && location.pathname.startsWith(link.to));
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                    style={{
                      color: isActive ? "var(--color-cyan)" : "var(--color-text-muted)",
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-lg"
                        style={{ background: "var(--color-cyan-dim)" }}
                        transition={{ type: "spring", stiffness: 380, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}

              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                  style={{
                    color: "var(--color-violet)",
                    background: "var(--color-violet-dim)",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  Admin
                </Link>
              )}
            </nav>

            {/* ── Right Actions ── */}
            <div className="flex items-center gap-1 ml-auto">

              {/* Search */}
              <div ref={searchRef} className="relative">
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="btn btn-ghost p-2.5 rounded-xl"
                  aria-label="Search"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={searchOpen ? "x" : "search"}
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {searchOpen ? <FiX size={18} /> : <FiSearch size={18} />}
                    </motion.div>
                  </AnimatePresence>
                </motion.button>

                {/* Search Panel */}
                <AnimatePresence>
                  {searchOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -8 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute right-0 top-14 w-80 rounded-2xl overflow-hidden shadow-2xl"
                      style={{
                        background: "var(--color-surface)",
                        border: "1px solid var(--color-border)",
                        boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 40px var(--color-cyan-dim)",
                      }}
                    >
                      {/* Input */}
                      <div className="p-3">
                        <div className="relative">
                          <FiSearch
                            size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2"
                            style={{ color: "var(--color-text-dim)" }}
                          />
                          <input
                            autoFocus
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSearchSubmit();
                              if (e.key === "Escape") setSearchOpen(false);
                            }}
                            placeholder="Search products..."
                            className="input pl-9 text-sm"
                          />
                        </div>
                      </div>

                      {/* Results */}
                      <AnimatePresence>
                        {(searchResults.length > 0 || searchLoading) && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="border-t"
                            style={{ borderColor: "var(--color-border)" }}
                          >
                            {searchLoading ? (
                              <div className="flex justify-center py-6">
                                <div
                                  className="w-5 h-5 rounded-full border-2 animate-spin"
                                  style={{
                                    borderColor: "var(--color-border)",
                                    borderTopColor: "var(--color-cyan)",
                                  }}
                                />
                              </div>
                            ) : (
                              <>
                                {searchResults.map((p, i) => (
                                  <motion.button
                                    key={p._id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.04 }}
                                    onClick={() => {
                                      navigate("/products/" + p._id);
                                      setSearchOpen(false);
                                      setSearchQuery("");
                                      setSearchResults([]);
                                    }}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/4"
                                  >
                                    <div
                                      className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0"
                                      style={{ background: "var(--color-surface-2)" }}
                                    >
                                      <img
                                        src={p.images[0]?.url}
                                        alt={p.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex-1 min-w-0 text-left">
                                      <p className="text-sm font-medium truncate">{p.name}</p>
                                      <p className="text-xs mt-0.5" style={{ color: "var(--color-cyan)" }}>
                                        ${p.price}
                                      </p>
                                    </div>
                                  </motion.button>
                                ))}
                                <div
                                  className="border-t p-2"
                                  style={{ borderColor: "var(--color-border)" }}
                                >
                                  <button
                                    onClick={handleSearchSubmit}
                                    className="w-full py-2 text-xs font-semibold rounded-lg transition-colors hover:bg-white/4"
                                    style={{ color: "var(--color-cyan)", fontFamily: "var(--font-display)" }}
                                  >
                                    View all results for "{searchQuery}"
                                  </button>
                                </div>
                              </>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Wishlist */}
              {user && (
                <motion.div whileTap={{ scale: 0.92 }}>
                  <Link
                    to="/wishlist"
                    className="btn btn-ghost p-2.5 rounded-xl relative"
                    aria-label="Wishlist"
                  >
                    <FiHeart size={18} />
                  </Link>
                </motion.div>
              )}

              {/* Cart */}
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => openCart(true)}
                className="btn btn-ghost p-2.5 rounded-xl relative"
                aria-label="Cart"
              >
                <FiShoppingCart size={18} />
                <AnimatePresence>
                  {itemCount > 0 && (
                    <motion.span
                      key={itemCount}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                      className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-xs font-black px-1"
                      style={{
                        background: "var(--color-cyan)",
                        color: "#03030a",
                        fontFamily: "var(--font-display)",
                        boxShadow: "0 0 10px var(--color-cyan-glow)",
                      }}
                    >
                      {itemCount > 9 ? "9+" : itemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* User Dropdown */}
              {user ? (
                <div ref={dropdownRef} className="relative">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setUserDropdown(!userDropdown)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-all duration-200"
                    style={{
                      background: userDropdown ? "var(--color-surface-2)" : "transparent",
                      border: "1px solid " + (userDropdown ? "var(--color-border)" : "transparent"),
                    }}
                  >
                    {/* Avatar */}
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                      style={{
                        background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))",
                        color: "#03030a",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <span
                      className="hidden sm:block text-sm max-w-[80px] truncate font-semibold"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {user.name?.split(" ")[0]}
                    </span>
                    <motion.div
                      animate={{ rotate: userDropdown ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FiChevronDown size={13} style={{ color: "var(--color-text-muted)" }} />
                    </motion.div>
                  </motion.button>

                  {/* Dropdown Panel */}
                  <AnimatePresence>
                    {userDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="absolute right-0 top-12 w-52 rounded-2xl overflow-hidden shadow-2xl"
                        style={{
                          background: "var(--color-surface)",
                          border: "1px solid var(--color-border)",
                          boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 40px var(--color-cyan-dim)",
                        }}
                      >
                        {/* User info */}
                        <div
                          className="px-4 py-3.5 border-b"
                          style={{ borderColor: "var(--color-border)" }}
                        >
                          <p className="font-bold text-sm truncate" style={{ fontFamily: "var(--font-display)" }}>
                            {user.name}
                          </p>
                          <p className="text-xs mt-0.5 truncate" style={{ color: "var(--color-text-muted)" }}>
                            {user.email}
                          </p>
                          <span
                            className="badge mt-1.5 inline-flex"
                            style={{
                              background: user.role === "admin"
                                ? "var(--color-violet-dim)"
                                : "var(--color-cyan-dim)",
                              color: user.role === "admin"
                                ? "var(--color-violet)"
                                : "var(--color-cyan)",
                            }}
                          >
                            {user.role}
                          </span>
                        </div>

                        {/* Links */}
                        <div className="p-2">
                          <DropdownLink
                            to="/profile"
                            icon={FiSettings}
                            label="Profile Settings"
                            onClick={() => setUserDropdown(false)}
                          />
                          <DropdownLink
                            to="/orders"
                            icon={FiPackage}
                            label="My Orders"
                            onClick={() => setUserDropdown(false)}
                          />
                          {user.role === "admin" && (
                            <DropdownLink
                              to="/admin"
                              icon={FiZap}
                              label="Admin Panel"
                              onClick={() => setUserDropdown(false)}
                            />
                          )}
                          <div
                            className="my-1 border-t"
                            style={{ borderColor: "var(--color-border)" }}
                          />
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-lg transition-all duration-150"
                            style={{ color: "var(--color-rose)" }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "var(--color-rose-dim)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "transparent";
                            }}
                          >
                            <FiLogOut size={14} /> Logout
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/login" className="btn btn-ghost px-4 py-2 text-sm">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-primary px-4 py-2 text-sm">
                    Get Started
                  </Link>
                </div>
              )}

              {/* Mobile hamburger */}
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => setMobileOpen(!mobileOpen)}
                className="btn btn-ghost p-2.5 rounded-xl md:hidden"
                aria-label="Menu"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={mobileOpen ? "close" : "open"}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
                  </motion.div>
                </AnimatePresence>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* ── Mobile Menu Overlay ─────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 md:hidden"
              style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 35 }}
              className="fixed right-0 top-0 bottom-0 z-40 w-72 flex flex-col md:hidden"
              style={{
                background: "var(--color-surface)",
                borderLeft: "1px solid var(--color-border)",
              }}
            >
              {/* Header */}
              <div
                className="flex items-center justify-between px-5 py-5 border-b"
                style={{ borderColor: "var(--color-border)" }}
              >
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{
                      background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))",
                    }}
                  >
                    <FiZap size={13} color="#03030a" />
                  </div>
                  <span
                    className="font-black text-base"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    NEXUS<span style={{ color: "var(--color-cyan)" }}>.</span>
                  </span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-ghost p-2 rounded-lg"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* Nav links */}
              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <Link
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
                      style={{
                        color: location.pathname === link.to
                          ? "var(--color-cyan)"
                          : "var(--color-text-muted)",
                        background: location.pathname === link.to
                          ? "var(--color-cyan-dim)"
                          : "transparent",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}

                {user?.role === "admin" && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold"
                    style={{
                      color: "var(--color-violet)",
                      background: "var(--color-violet-dim)",
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    <FiZap size={14} /> Admin Panel
                  </Link>
                )}

                {user && (
                  <>
                    <div
                      className="border-t my-3"
                      style={{ borderColor: "var(--color-border)" }}
                    />
                    {[
                      { to: "/orders",   icon: FiPackage,  label: "My Orders"   },
                      { to: "/wishlist", icon: FiHeart,    label: "Wishlist"     },
                      { to: "/profile",  icon: FiSettings, label: "Profile"      },
                    ].map((item, i) => (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.06 }}
                      >
                        <Link
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          <item.icon size={15} />
                          {item.label}
                        </Link>
                      </motion.div>
                    ))}
                  </>
                )}
              </div>

              {/* Footer */}
              <div
                className="p-4 border-t space-y-3"
                style={{ borderColor: "var(--color-border)" }}
              >
                {user ? (
                  <button
                    onClick={() => { setMobileOpen(false); handleLogout(); }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all"
                    style={{
                      background: "var(--color-rose-dim)",
                      color: "var(--color-rose)",
                      border: "1px solid rgba(244,63,94,0.2)",
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    <FiLogOut size={15} /> Logout
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="btn btn-primary w-full py-3 text-sm"
                    >
                      Get Started
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn btn-ghost w-full py-3 text-sm"
                    >
                      Sign In
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Height spacer */}
      <div className="h-16" />
    </>
  );
};

export default Navbar;