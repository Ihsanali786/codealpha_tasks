import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUsers, FiPackage, FiShoppingCart, FiDollarSign, FiAlertTriangle, FiArrowRight } from "react-icons/fi";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { adminAPI } from "../../services/api";
import Spinner from "../../components/ui/Spinner";
import { formatPrice, formatDate, getStatusColor } from "../../utils/helpers";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CHART_COLORS = ["#63e7ff","#8b5cf6","#f59e0b","#10b981","#f43f5e"];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(({ data: d }) => {
      setData(d);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!data) return null;

  const chartData = data.monthlyRevenue.map((m) => ({
    name: MONTHS[m._id.month - 1],
    revenue: Math.round(m.revenue),
    orders: m.orders,
  }));

  const statCards = [
    { label: "Total Revenue", value: formatPrice(data.stats.totalRevenue), icon: FiDollarSign, color: "var(--color-cyan)", bg: "var(--color-cyan-dim)" },
    { label: "Total Orders",  value: data.stats.totalOrders,               icon: FiShoppingCart, color: "#10b981",           bg: "rgba(16,185,129,0.1)" },
    { label: "Products",      value: data.stats.totalProducts,             icon: FiPackage,      color: "#8b5cf6",           bg: "rgba(139,92,246,0.1)" },
    { label: "Customers",     value: data.stats.totalUsers,                icon: FiUsers,        color: "#f59e0b",           bg: "rgba(245,158,11,0.1)" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)" }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>Welcome back, Admin</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div key={card.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="rounded-2xl p-5"
            style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>{card.label}</p>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: card.bg }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
            </div>
            <p className="text-3xl font-black" style={{ fontFamily: "var(--font-display)", color: card.color }}>
              {card.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="xl:col-span-2 rounded-2xl p-5"
          style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <h2 className="font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>Revenue (Last 6 Months)</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#63e7ff" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#63e7ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: "#555570", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#555570", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => "$" + v} />
                <Tooltip
                  contentStyle={{ background: "#13131e", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "0.75rem", color: "#f0f0f8" }}
                  formatter={(v) => ["$" + v, "Revenue"]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#63e7ff" strokeWidth={2} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center" style={{ color: "var(--color-text-dim)" }}>
              No data yet
            </div>
          )}
        </div>

        {/* Order status pie */}
        <div className="rounded-2xl p-5"
          style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <h2 className="font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>Order Status</h2>
          {data.orderStatusCounts.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={data.orderStatusCounts} dataKey="count" nameKey="_id" cx="50%" cy="50%" innerRadius={45} outerRadius={75}>
                    {data.orderStatusCounts.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {data.orderStatusCounts.map((s, i) => (
                  <div key={s._id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                      <span className="capitalize" style={{ color: "var(--color-text-muted)" }}>{s._id}</span>
                    </div>
                    <span className="font-semibold">{s.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center" style={{ color: "var(--color-text-dim)" }}>No orders</div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--color-border)" }}>
            <h2 className="font-bold" style={{ fontFamily: "var(--font-display)" }}>Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs flex items-center gap-1" style={{ color: "var(--color-cyan)" }}>
              View all <FiArrowRight size={12} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
                  {["Order", "Customer", "Amount", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--color-text-dim)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-white/2 transition-colors"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}>
                    <td className="px-4 py-3">
                      <p className="text-xs font-mono font-semibold">#{order.orderNumber}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--color-text-dim)" }}>{formatDate(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm">{order.user?.name || "N/A"}</p>
                      <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold" style={{ color: "var(--color-cyan)" }}>
                      {formatPrice(order.totalPrice)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={"badge " + getStatusColor(order.status)}>{order.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low stock */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: "var(--color-border)" }}>
            <div className="flex items-center gap-2">
              <FiAlertTriangle size={16} style={{ color: "#f59e0b" }} />
              <h2 className="font-bold" style={{ fontFamily: "var(--font-display)" }}>Low Stock</h2>
            </div>
            <Link to="/admin/products" className="text-xs flex items-center gap-1" style={{ color: "var(--color-cyan)" }}>
              Manage <FiArrowRight size={12} />
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {data.lowStock.length === 0 ? (
              <p className="text-center py-8 text-sm" style={{ color: "var(--color-text-muted)" }}>All products well stocked!</p>
            ) : (
              data.lowStock.map((p) => (
                <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: "var(--color-surface)", border: "1px solid var(--color-border)" }}>
                  <img src={p.images[0]?.url} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: p.stock === 0 ? "var(--color-rose)" : "#f59e0b" }}>
                      {p.stock === 0 ? "Out of stock" : p.stock + " remaining"}
                    </p>
                  </div>
                  <div className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: p.stock === 0 ? "var(--color-rose)" : "#f59e0b" }} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;