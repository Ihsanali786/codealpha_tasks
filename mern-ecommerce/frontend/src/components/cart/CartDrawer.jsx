import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiShoppingCart, FiPlus, FiMinus, FiTrash2 } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../utils/helpers";

const CartDrawer = () => {
  const { cart, isOpen, setIsOpen, updateItem, removeItem, subtotal, itemCount } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 35 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md flex flex-col"
            style={{ background: "var(--color-surface)", borderLeft: "1px solid var(--color-border)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--color-border)" }}>
              <div className="flex items-center gap-2">
                <FiShoppingCart style={{ color: "var(--color-cyan)" }} />
                <span className="font-bold" style={{ fontFamily: "var(--font-display)" }}>
                  Cart
                </span>
                {itemCount > 0 && (
                  <span className="badge" style={{ background: "var(--color-cyan-dim)", color: "var(--color-cyan)" }}>
                    {itemCount}
                  </span>
                )}
              </div>
              <button onClick={() => setIsOpen(false)} className="btn btn-ghost p-2 rounded-lg">
                <FiX />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {cart.items?.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-full gap-4"
                >
                  <div className="w-20 h-20 rounded-full flex items-center justify-center"
                    style={{ background: "var(--color-surface-2)" }}>
                    <FiShoppingCart size={32} style={{ color: "var(--color-text-dim)" }} />
                  </div>
                  <p style={{ color: "var(--color-text-muted)" }}>Your cart is empty</p>
                  <button onClick={() => setIsOpen(false)} className="btn btn-outline px-6">
                    Browse Products
                  </button>
                </motion.div>
              ) : (
                cart.items.map((item, i) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex gap-3 p-3 rounded-xl"
                    style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}
                  >
                    <img src={item.image} alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      {item.variant && Object.keys(item.variant).length > 0 && (
                        <p className="text-xs mt-0.5" style={{ color: "var(--color-text-dim)" }}>
                          {Object.values(item.variant).join(" / ")}
                        </p>
                      )}
                      <p className="text-sm font-bold mt-1" style={{ color: "var(--color-cyan)" }}>
                        {formatPrice(item.price)}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 rounded-lg overflow-hidden"
                          style={{ border: "1px solid var(--color-border)" }}>
                          <button onClick={() => updateItem(item._id, item.quantity - 1)}
                            className="p-1.5 hover:bg-white/5 transition-colors">
                            <FiMinus size={12} />
                          </button>
                          <span className="px-2 text-sm font-semibold">{item.quantity}</span>
                          <button onClick={() => updateItem(item._id, item.quantity + 1)}
                            className="p-1.5 hover:bg-white/5 transition-colors">
                            <FiPlus size={12} />
                          </button>
                        </div>
                        <button onClick={() => removeItem(item._id)}
                          className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10"
                          style={{ color: "var(--color-rose)" }}>
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.items?.length > 0 && (
              <div className="px-5 py-4 border-t space-y-3" style={{ borderColor: "var(--color-border)" }}>
                <div className="flex justify-between text-sm">
                  <span style={{ color: "var(--color-text-muted)" }}>Subtotal</span>
                  <span className="font-bold">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>
                  Shipping & taxes calculated at checkout
                </p>
                <Link to="/checkout" onClick={() => setIsOpen(false)} className="btn btn-primary w-full py-3">
                  Checkout — {formatPrice(subtotal)}
                </Link>
                <Link to="/cart" onClick={() => setIsOpen(false)}
                  className="block text-center text-sm py-2 transition-colors hover:opacity-70"
                  style={{ color: "var(--color-text-muted)" }}>
                  View Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;