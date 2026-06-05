import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { cartAPI } from "../services/api";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false); // Cart drawer state

  const fetchCart = useCallback(async () => {
    if (!user) return setCart({ items: [] });
    try {
      const { data } = await cartAPI.get();
      setCart(data.cart);
    } catch { setCart({ items: [] }); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, quantity = 1, variant = {}) => {
    if (!user) { toast.error("Please login to add to cart"); return false; }
    setLoading(true);
    try {
      const { data } = await cartAPI.add({ productId, quantity, variant });
      setCart(data.cart);
      setIsOpen(true); // Open drawer
      toast.success("Added to cart!");
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add");
      return false;
    } finally { setLoading(false); }
  };

  const updateItem = async (itemId, quantity) => {
    try {
      const { data } = await cartAPI.update(itemId, { quantity });
      setCart(data.cart);
    } catch { toast.error("Failed to update"); }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await cartAPI.remove(itemId);
      setCart(data.cart);
      toast.success("Item removed");
    } catch { toast.error("Failed to remove"); }
  };

  const clearCart = async () => {
    try {
      await cartAPI.clear();
      setCart({ items: [] });
    } catch { setCart({ items: [] }); }
  };

  const itemCount = cart.items?.reduce((s, i) => s + i.quantity, 0) || 0;
  const subtotal = cart.items?.reduce((s, i) => s + i.price * i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, loading, isOpen, setIsOpen, addToCart, updateItem, removeItem, clearCart, itemCount, subtotal, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
};