import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nexus_user") || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // Verify token on mount
  useEffect(() => {
    const verify = async () => {
      if (user?.token) {
        try {
          const { data } = await authAPI.getMe();
          setUser((prev) => ({ ...prev, ...data.user }));
        } catch {
          localStorage.removeItem("nexus_user");
          setUser(null);
        }
      }
      setInitializing(false);
    };
    verify();
  }, []);

  const saveUser = (userData) => {
    localStorage.setItem("nexus_user", JSON.stringify(userData));
    setUser(userData);
  };

  const register = async (formData) => {
    setLoading(true);
    try {
      const { data } = await authAPI.register(formData);
      saveUser(data.user ? { ...data.user, token: data.token } : null);
      toast.success("Welcome to Nexus Shop!");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
      toast.error(msg);
      return { success: false, message: msg };
    } finally { setLoading(false); }
  };

  const login = async (formData) => {
    setLoading(true);
    try {
      const { data } = await authAPI.login(formData);
      saveUser({ ...data.user, token: data.token });
      toast.success("Welcome back, " + data.user.name + "!");
      return { success: true, role: data.user.role };
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      toast.error(msg);
      return { success: false, message: msg };
    } finally { setLoading(false); }
  };

  const logout = async () => {
    try { await authAPI.logout(); } catch {}
    localStorage.removeItem("nexus_user");
    setUser(null);
    toast.success("Logged out");
  };

  const toggleWishlist = async (productId) => {
    if (!user) { toast.error("Please login first"); return; }
    try {
      const { data } = await authAPI.toggleWishlist(productId);
      setUser((prev) => ({ ...prev, wishlist: data.wishlist }));
      return data.wishlist;
    } catch { toast.error("Failed to update wishlist"); }
  };

  const isInWishlist = useCallback((productId) => {
    return user?.wishlist?.some((item) =>
      (item._id || item).toString() === productId.toString()
    ) || false;
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, initializing, register, login, logout, toggleWishlist, isInWishlist }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
};