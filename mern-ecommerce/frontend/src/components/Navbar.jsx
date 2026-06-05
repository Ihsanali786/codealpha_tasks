import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiMoon, FiSun, FiLogOut, FiSettings } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useEffect } from "react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const navigate = useNavigate();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="text-2xl font-extrabold text-blue-600">
            🛒 ShopZone
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 font-medium transition">Home</Link>
            {user?.role === "admin" && (
              <Link to="/admin" className="text-purple-600 dark:text-purple-400 font-medium hover:underline">Admin</Link>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Dark Mode Toggle */}
            <button onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              {darkMode ? <FiSun /> : <FiMoon />}
            </button>

            {/* Wishlist */}
            {user && (
              <Link to="/wishlist" className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                <FiHeart />
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="relative p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              <FiShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                    {user.name[0].toUpperCase()}
                  </div>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="px-4 py-3 border-b dark:border-gray-700">
                      <p className="font-semibold text-sm">{user.name}</p>
                      <p className="text-gray-400 text-xs">{user.email}</p>
                    </div>
                    <Link to="/orders" onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <FiSettings size={14} /> My Orders
                    </Link>
                    {user.role === "admin" && (
                      <Link to="/admin" onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-purple-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                        <FiSettings size={14} /> Admin Panel
                      </Link>
                    )}
                    <button onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition">
                      <FiLogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary px-4 py-2 flex items-center gap-2 text-sm">
                <FiUser /> Login
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t dark:border-gray-700 py-4 space-y-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 px-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">Home</Link>
            <Link to="/cart" onClick={() => setMobileOpen(false)} className="block py-2 px-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">Cart ({cartCount})</Link>
            {user && <Link to="/orders" onClick={() => setMobileOpen(false)} className="block py-2 px-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">Orders</Link>}
            {user?.role === "admin" && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block py-2 px-4 text-purple-600 hover:bg-purple-50 rounded-lg">Admin</Link>}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;