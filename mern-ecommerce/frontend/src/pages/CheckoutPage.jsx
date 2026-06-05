import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMapPin, FiCreditCard, FiTag, FiCheck } from "react-icons/fi";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { orderAPI } from "../services/api";
import Spinner from "../components/ui/Spinner";
import { formatPrice } from "../utils/helpers";
import toast from "react-hot-toast";

const CheckoutPage = () => {
  const { cart, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponData, setCouponData] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [address, setAddress] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    street: "",
    city: "",
    state: "",
    country: "United States",
    zip: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");

  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.1;
  const discount = couponData?.discount || 0;
  const total = subtotal + shipping + tax - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setApplyingCoupon(true);
    try {
      const { data } = await orderAPI.applyCoupon({ code: couponCode, cartTotal: subtotal });
      setCouponData(data.coupon);
      toast.success("Coupon applied! Saved " + formatPrice(data.coupon.discount));
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid coupon");
    } finally { setApplyingCoupon(false); }
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await orderAPI.place({
        shippingAddress: address,
        paymentMethod,
        couponCode: couponData?.code,
      });
      await clearCart();
      toast.success("Order placed! #" + data.order.orderNumber);
      navigate("/orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Order failed");
    } finally { setLoading(false); }
  };

  if (cart.items?.length === 0) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-xl">Your cart is empty</p>
      <Link to="/products" className="btn btn-primary">Shop Now</Link>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-black mb-8" style={{ fontFamily: "var(--font-display)" }}>Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-10">
        {[1, 2].map((s) => (
          <div key={s} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all"
              style={{
                background: step >= s ? "var(--color-cyan)" : "var(--color-surface-2)",
                color: step >= s ? "#050508" : "var(--color-text-dim)",
                border: "1px solid " + (step >= s ? "var(--color-cyan)" : "var(--color-border)"),
              }}>
              {step > s ? <FiCheck size={14} /> : s}
            </div>
            <span className="text-sm" style={{ color: step >= s ? "var(--color-text)" : "var(--color-text-dim)" }}>
              {s === 1 ? "Shipping" : "Payment"}
            </span>
            {s < 2 && <div className="w-12 h-px" style={{ background: "var(--color-border)" }} />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Form */}
        <div className="lg:col-span-2">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              className="glass rounded-2xl p-6 space-y-4" style={{ border: "1px solid var(--color-border)" }}>
              <div className="flex items-center gap-2 mb-2">
                <FiMapPin style={{ color: "var(--color-cyan)" }} />
                <h2 className="font-bold" style={{ fontFamily: "var(--font-display)" }}>Shipping Address</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: "fullName", label: "Full Name", col: 1 },
                  { key: "email",    label: "Email",     col: 1 },
                  { key: "phone",    label: "Phone",     col: 1 },
                  { key: "street",   label: "Street Address", col: 2 },
                  { key: "city",     label: "City",      col: 1 },
                  { key: "state",    label: "State",     col: 1 },
                  { key: "country",  label: "Country",   col: 1 },
                  { key: "zip",      label: "ZIP Code",  col: 1 },
                ].map((f) => (
                  <div key={f.key} className={f.col === 2 ? "sm:col-span-2" : ""}>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--color-text-muted)" }}>{f.label}</label>
                    <input value={address[f.key]} onChange={(e) => setAddress({ ...address, [f.key]: e.target.value })}
                      className="input text-sm" required />
                  </div>
                ))}
              </div>

              <button onClick={() => setStep(2)} className="btn btn-primary w-full py-3 mt-2">
                Continue to Payment
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              className="glass rounded-2xl p-6 space-y-5" style={{ border: "1px solid var(--color-border)" }}>
              <div className="flex items-center gap-2 mb-2">
                <FiCreditCard style={{ color: "var(--color-cyan)" }} />
                <h2 className="font-bold" style={{ fontFamily: "var(--font-display)" }}>Payment Method</h2>
              </div>

              {[
                { id: "cod", label: "Cash on Delivery", desc: "Pay when you receive your order" },
                { id: "card", label: "Credit / Debit Card", desc: "Stripe integration (demo)" },
              ].map((method) => (
                <label key={method.id}
                  className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
                  style={{
                    background: paymentMethod === method.id ? "var(--color-cyan-dim)" : "var(--color-surface-2)",
                    border: "1px solid " + (paymentMethod === method.id ? "var(--color-cyan)" : "var(--color-border)"),
                  }}>
                  <input type="radio" name="payment" value={method.id} checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)} className="sr-only" />
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: paymentMethod === method.id ? "var(--color-cyan)" : "var(--color-border)" }}>
                    {paymentMethod === method.id && <div className="w-2 h-2 rounded-full" style={{ background: "var(--color-cyan)" }} />}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{method.label}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{method.desc}</p>
                  </div>
                </label>
              ))}

              <div className="flex gap-2 pt-2">
                <button onClick={() => setStep(1)} className="btn btn-ghost px-5 py-2.5">
                  Back
                </button>
                <motion.button whileTap={{ scale: 0.98 }} onClick={handlePlaceOrder}
                  disabled={loading}
                  className="btn btn-primary flex-1 py-3">
                  {loading ? <Spinner size="sm" /> : "Place Order — " + formatPrice(total)}
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="glass rounded-2xl p-5" style={{ border: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-2 mb-3">
              <FiTag size={15} style={{ color: "var(--color-cyan)" }} />
              <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-display)" }}>Coupon Code</h3>
            </div>
            <div className="flex gap-2">
              <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)}
                placeholder="e.g. NEXUS10" className="input text-sm flex-1" />
              <button onClick={handleApplyCoupon} disabled={applyingCoupon || couponData}
                className="btn btn-outline px-4 text-sm disabled:opacity-40">
                {applyingCoupon ? <Spinner size="sm" /> : "Apply"}
              </button>
            </div>
            {couponData && (
              <p className="text-xs mt-2" style={{ color: "var(--color-emerald)" }}>
                Coupon applied! -{formatPrice(couponData.discount)}
              </p>
            )}
          </div>

          {/* Order Summary */}
          <div className="glass rounded-2xl p-5" style={{ border: "1px solid var(--color-border)" }}>
            <h3 className="font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>Order Summary</h3>
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {cart.items?.map((item) => (
                <div key={item._id} className="flex gap-3">
                  <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{item.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-text-dim)" }}>
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="text-xs font-bold" style={{ color: "var(--color-cyan)" }}>
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              {[
                ["Subtotal", formatPrice(subtotal)],
                ["Shipping", shipping === 0 ? "FREE" : formatPrice(shipping)],
                ["Tax (10%)", formatPrice(tax)],
                ...(discount > 0 ? [["Discount", "-" + formatPrice(discount)]] : []),
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between">
                  <span style={{ color: "var(--color-text-muted)" }}>{label}</span>
                  <span style={{ color: label === "Discount" ? "var(--color-emerald)" : "inherit" }}>{val}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-base pt-2 border-t" style={{ borderColor: "var(--color-border)" }}>
                <span>Total</span>
                <span style={{ color: "var(--color-cyan)" }}>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;