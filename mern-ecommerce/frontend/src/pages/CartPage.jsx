import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiShoppingCart, FiTrash2, FiPlus, FiMinus, FiArrowRight } from "react-icons/fi";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/helpers";

const CartPage = () => {
  const { cart, updateItem, removeItem, subtotal, itemCount } = useCart();
  const items = cart.items || [];

  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-5"
        >
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{ background: "var(--color-surface-2)" }}
          >
            <FiShoppingCart size={40} style={{ color: "var(--color-text-dim)" }} />
          </div>
          <h2 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)" }}>
            Your cart is empty
          </h2>
          <p style={{ color: "var(--color-text-muted)" }}>
            Add some products to get started
          </p>
          <Link to="/products" className="btn btn-primary px-8 py-3">
            Start Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1
        className="text-3xl font-black mb-8"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Cart
        <span className="text-lg ml-3" style={{ color: "var(--color-text-muted)" }}>
          ({itemCount} {itemCount === 1 ? "item" : "items"})
        </span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items list */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item._id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ duration: 0.25 }}
                className="flex gap-4 p-4 rounded-2xl"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                }}
              >
                {/* Image */}
                <Link to={"/products/" + item.product} className="flex-shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl"
                    style={{ background: "var(--color-surface-2)" }}
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={"/products/" + item.product}
                    className="font-semibold text-sm sm:text-base hover:opacity-70 transition-opacity line-clamp-2"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {item.name}
                  </Link>

                  {item.variant && Object.keys(item.variant).length > 0 && (
                    <p className="text-xs mt-1" style={{ color: "var(--color-text-dim)" }}>
                      {Object.entries(item.variant)
                        .map(([k, v]) => k + ": " + v)
                        .join(" / ")}
                    </p>
                  )}

                  <p
                    className="text-lg font-black mt-1"
                    style={{ color: "var(--color-cyan)", fontFamily: "var(--font-display)" }}
                  >
                    {formatPrice(item.price)}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    {/* Qty control */}
                    <div
                      className="flex items-center rounded-xl overflow-hidden"
                      style={{ border: "1px solid var(--color-border)" }}
                    >
                      <button
                        onClick={() => updateItem(item._id, item.quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center transition-colors hover:bg-white/5"
                      >
                        <FiMinus size={13} />
                      </button>
                      <span
                        className="w-10 text-center text-sm font-bold"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateItem(item._id, item.quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center transition-colors hover:bg-white/5"
                      >
                        <FiPlus size={13} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold hidden sm:block">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                      <button
                        onClick={() => removeItem(item._id)}
                        className="p-2 rounded-lg transition-colors hover:bg-red-500/10"
                        style={{ color: "var(--color-rose)" }}
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order summary */}
        <div>
          <div
            className="sticky top-24 glass rounded-2xl p-6"
            style={{ border: "1px solid var(--color-border)" }}
          >
            <h2
              className="font-bold text-lg mb-5"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Order Summary
            </h2>

            <div className="space-y-3 text-sm mb-5">
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-muted)" }}>
                  Subtotal ({itemCount} items)
                </span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-muted)" }}>Shipping</span>
                <span
                  className="font-semibold"
                  style={{ color: shipping === 0 ? "var(--color-emerald)" : "inherit" }}
                >
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-muted)" }}>Tax (10%)</span>
                <span className="font-semibold">{formatPrice(tax)}</span>
              </div>

              {subtotal < 50 && (
                <div
                  className="text-xs p-3 rounded-xl"
                  style={{
                    background: "var(--color-cyan-dim)",
                    color: "var(--color-cyan)",
                  }}
                >
                  Add {formatPrice(50 - subtotal)} more for free shipping!
                </div>
              )}
            </div>

            <div
              className="flex justify-between font-bold text-lg pt-4 mb-5 border-t"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span>Total</span>
              <span style={{ color: "var(--color-cyan)" }}>{formatPrice(total)}</span>
            </div>

            <Link to="/checkout" className="btn btn-primary w-full py-3.5 text-base">
              Checkout <FiArrowRight />
            </Link>

            <Link
              to="/products"
              className="block text-center text-sm mt-4 transition-opacity hover:opacity-70"
              style={{ color: "var(--color-text-muted)" }}
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;