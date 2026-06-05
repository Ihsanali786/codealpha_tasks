import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPackage, FiChevronDown, FiChevronUp, FiMapPin, FiClock } from "react-icons/fi";
import { orderAPI } from "../services/api";
import Spinner from "../components/ui/Spinner";
import { formatPrice, formatDate, getStatusColor } from "../utils/helpers";

const TIMELINE = ["pending", "confirmed", "processing", "shipped", "delivered"];

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    orderAPI.getMy().then(({ data }) => {
      setOrders(data.orders || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <FiPackage size={24} style={{ color: "var(--color-cyan)" }} />
        <h1 className="text-3xl font-black" style={{ fontFamily: "var(--font-display)" }}>My Orders</h1>
      </div>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6"
            style={{ background: "var(--color-surface-2)" }}>
            <FiPackage size={40} style={{ color: "var(--color-text-dim)" }} />
          </div>
          <h2 className="text-xl font-bold mb-2">No orders yet</h2>
          <p style={{ color: "var(--color-text-muted)" }}>Start shopping to see your orders here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expanded === order._id;
            const statusIdx = TIMELINE.indexOf(order.status);

            return (
              <motion.div key={order._id} layout
                className="rounded-2xl overflow-hidden"
                style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
                {/* Header */}
                <button
                  onClick={() => setExpanded(isExpanded ? null : order._id)}
                  className="w-full flex flex-wrap items-center gap-4 p-5 text-left hover:bg-white/2 transition-colors"
                >
                  <div>
                    <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>Order</p>
                    <p className="font-bold text-sm" style={{ fontFamily: "monospace" }}>#{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>Date</p>
                    <p className="text-sm font-medium">{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>Total</p>
                    <p className="text-sm font-bold" style={{ color: "var(--color-cyan)" }}>{formatPrice(order.totalPrice)}</p>
                  </div>
                  <div>
                    <span className={"badge " + getStatusColor(order.status)}>
                      {order.status}
                    </span>
                  </div>
                  <div className="ml-auto">
                    {isExpanded ? <FiChevronUp style={{ color: "var(--color-text-muted)" }} /> : <FiChevronDown style={{ color: "var(--color-text-muted)" }} />}
                  </div>
                </button>

                {/* Expanded */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 border-t space-y-6" style={{ borderColor: "var(--color-border)" }}>
                        {/* Progress bar */}
                        {order.status !== "cancelled" && (
                          <div className="pt-5">
                            <div className="flex items-center justify-between mb-2">
                              {TIMELINE.map((s, i) => (
                                <div key={s} className="flex flex-col items-center gap-1 flex-1">
                                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                                    style={{
                                      background: i <= statusIdx ? "var(--color-cyan)" : "var(--color-surface-2)",
                                      border: "2px solid " + (i <= statusIdx ? "var(--color-cyan)" : "var(--color-border)"),
                                    }}>
                                    {i < statusIdx && <span style={{ color: "#050508" }}>✓</span>}
                                  </div>
                                  <p className="text-xs capitalize hidden sm:block" style={{ color: i <= statusIdx ? "var(--color-cyan)" : "var(--color-text-dim)" }}>
                                    {s}
                                  </p>
                                </div>
                              ))}
                            </div>
                            <div className="relative h-1 rounded-full" style={{ background: "var(--color-surface-2)" }}>
                              <motion.div initial={{ width: 0 }} animate={{ width: ((statusIdx / (TIMELINE.length - 1)) * 100) + "%" }}
                                transition={{ duration: 0.8 }} className="absolute top-0 left-0 h-full rounded-full"
                                style={{ background: "var(--color-cyan)" }} />
                            </div>
                          </div>
                        )}

                        {/* Items */}
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--color-text-dim)" }}>Items</p>
                          <div className="space-y-3">
                            {order.items.map((item, i) => (
                              <div key={i} className="flex gap-3">
                                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                                <div className="flex-1">
                                  <p className="text-sm font-medium">{item.name}</p>
                                  <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                                    Qty: {item.quantity} × {formatPrice(item.price)}
                                  </p>
                                </div>
                                <p className="text-sm font-bold" style={{ color: "var(--color-cyan)" }}>
                                  {formatPrice(item.price * item.quantity)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Shipping & Summary */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--color-text-dim)" }}>
                              Shipping To
                            </p>
                            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                              {order.shippingAddress.fullName}<br />
                              {order.shippingAddress.street}<br />
                              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}<br />
                              {order.shippingAddress.country}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--color-text-dim)" }}>
                              Summary
                            </p>
                            <div className="space-y-1 text-sm">
                              {[
                                ["Subtotal", formatPrice(order.itemsPrice)],
                                ["Shipping", order.shippingPrice === 0 ? "FREE" : formatPrice(order.shippingPrice)],
                                ["Tax", formatPrice(order.taxPrice)],
                                ...(order.discountAmount > 0 ? [["Discount", "-" + formatPrice(order.discountAmount)]] : []),
                                ["Total", formatPrice(order.totalPrice)],
                              ].map(([k, v]) => (
                                <div key={k} className="flex justify-between">
                                  <span style={{ color: "var(--color-text-muted)" }}>{k}</span>
                                  <span className={k === "Total" ? "font-bold" : ""}
                                    style={{ color: k === "Total" ? "var(--color-cyan)" : "inherit" }}>{v}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;