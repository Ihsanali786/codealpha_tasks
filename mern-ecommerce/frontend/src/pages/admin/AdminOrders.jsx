import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiChevronDown, FiChevronUp, FiSearch } from "react-icons/fi";
import { adminAPI } from "../../services/api";
import Spinner from "../../components/ui/Spinner";
import { formatPrice, formatDate, getStatusColor } from "../../utils/helpers";
import toast from "react-hot-toast";

const STATUSES = [
  "pending","confirmed","processing","shipped","delivered","cancelled","refunded",
];

const AdminOrders = () => {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [total, setTotal]       = useState(0);
  const [statusFilter, setStatusFilter] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getOrders({
        page,
        limit: 15,
        ...(statusFilter && { status: statusFilter }),
      });
      setOrders(data.orders || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await adminAPI.updateOrderStatus(orderId, { status });
      toast.success("Status updated to: " + status);
      fetchOrders();
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1
            className="text-2xl font-black"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Orders
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {total} total orders
          </p>
        </div>

        {/* Status filter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setStatusFilter(""); setPage(1); }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: !statusFilter ? "var(--color-cyan)" : "var(--color-surface-2)",
              color: !statusFilter ? "#050508" : "var(--color-text-muted)",
              border: "1px solid var(--color-border)",
            }}
          >
            All
          </button>
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
              style={{
                background:
                  statusFilter === s ? "var(--color-cyan)" : "var(--color-surface-2)",
                color: statusFilter === s ? "#050508" : "var(--color-text-muted)",
                border: "1px solid var(--color-border)",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div
              className="text-center py-20 rounded-2xl"
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-border)",
                color: "var(--color-text-muted)",
              }}
            >
              No orders found
            </div>
          ) : (
            orders.map((order) => {
              const isOpen = expanded === order._id;
              return (
                <motion.div
                  key={order._id}
                  layout
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  {/* Row */}
                  <div
                    className="flex flex-wrap items-center gap-4 px-5 py-4 cursor-pointer hover:bg-white/2 transition-colors"
                    onClick={() => setExpanded(isOpen ? null : order._id)}
                  >
                    <div className="min-w-[100px]">
                      <p
                        className="font-bold text-xs font-mono"
                        style={{ color: "var(--color-cyan)" }}
                      >
                        #{order.orderNumber}
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: "var(--color-text-dim)" }}
                      >
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex-1 min-w-[140px]">
                      <p className="text-sm font-semibold">
                        {order.user?.name || "N/A"}
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: "var(--color-text-dim)" }}
                      >
                        {order.user?.email}
                      </p>
                    </div>

                    <div className="text-sm font-bold" style={{ color: "var(--color-cyan)" }}>
                      {formatPrice(order.totalPrice)}
                    </div>

                    <div className="min-w-[140px]">
                      <select
                        value={order.status}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleStatusUpdate(order._id, e.target.value);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-semibold rounded-lg px-2 py-1.5 cursor-pointer outline-none"
                        style={{
                          background: "var(--color-surface-2)",
                          border: "1px solid var(--color-border)",
                          color: "var(--color-text)",
                        }}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} style={{ textTransform: "capitalize" }}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ color: "var(--color-text-dim)" }}>
                      {isOpen ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                    </div>
                  </div>

                  {/* Expanded details */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div
                          className="px-5 pb-5 border-t"
                          style={{ borderColor: "var(--color-border)" }}
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5">
                            {/* Items */}
                            <div className="sm:col-span-2">
                              <p
                                className="text-xs font-semibold uppercase tracking-widest mb-3"
                                style={{ color: "var(--color-text-dim)" }}
                              >
                                Items ({order.items.length})
                              </p>
                              <div className="space-y-2">
                                {order.items.map((item, i) => (
                                  <div key={i} className="flex gap-3 items-center">
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-10 h-10 rounded-lg object-cover"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm truncate">{item.name}</p>
                                      <p
                                        className="text-xs"
                                        style={{ color: "var(--color-text-dim)" }}
                                      >
                                        {item.quantity} × {formatPrice(item.price)}
                                      </p>
                                    </div>
                                    <p
                                      className="text-sm font-bold"
                                      style={{ color: "var(--color-cyan)" }}
                                    >
                                      {formatPrice(item.price * item.quantity)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Shipping & Totals */}
                            <div>
                              <p
                                className="text-xs font-semibold uppercase tracking-widest mb-3"
                                style={{ color: "var(--color-text-dim)" }}
                              >
                                Shipping
                              </p>
                              <p
                                className="text-sm"
                                style={{ color: "var(--color-text-muted)" }}
                              >
                                {order.shippingAddress.fullName}<br />
                                {order.shippingAddress.street}<br />
                                {order.shippingAddress.city},{" "}
                                {order.shippingAddress.state}<br />
                                {order.shippingAddress.country},{" "}
                                {order.shippingAddress.zip}
                              </p>

                              <div
                                className="mt-4 pt-4 border-t space-y-1.5 text-xs"
                                style={{ borderColor: "var(--color-border)" }}
                              >
                                {[
                                  ["Subtotal",  formatPrice(order.itemsPrice)],
                                  ["Shipping",  order.shippingPrice === 0 ? "FREE" : formatPrice(order.shippingPrice)],
                                  ["Tax",       formatPrice(order.taxPrice)],
                                  ...(order.discountAmount > 0
                                    ? [["Discount", "-" + formatPrice(order.discountAmount)]]
                                    : []),
                                  ["Total",     formatPrice(order.totalPrice)],
                                ].map(([k, v]) => (
                                  <div key={k} className="flex justify-between">
                                    <span style={{ color: "var(--color-text-muted)" }}>{k}</span>
                                    <span
                                      className={k === "Total" ? "font-bold" : ""}
                                      style={{
                                        color:
                                          k === "Total"
                                            ? "var(--color-cyan)"
                                            : "inherit",
                                      }}
                                    >
                                      {v}
                                    </span>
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
            })
          )}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className="w-8 h-8 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: page === p ? "var(--color-cyan)" : "var(--color-surface-2)",
                color: page === p ? "#050508" : "var(--color-text-muted)",
                border: "1px solid var(--color-border)",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;