import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMail, FiLock, FiEye, FiEyeOff, FiZap } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/ui/Spinner";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form);
    if (result.success) {
      navigate(result.role === "admin" ? "/admin" : from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative"
      style={{
        background: "radial-gradient(ellipse at 50% 0%, rgba(99,231,255,0.07) 0%, transparent 60%)",
      }}>
      {/* Grid bg */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))" }}>
              <FiZap size={18} color="#050508" />
            </div>
            <span className="text-xl font-black" style={{ fontFamily: "var(--font-display)" }}>
              NEXUS<span style={{ color: "var(--color-cyan)" }}>.</span>
            </span>
          </Link>
          <h1 className="text-2xl font-black mb-2" style={{ fontFamily: "var(--font-display)" }}>Welcome back</h1>
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>Sign in to your account</p>
        </div>

        <div className="glass rounded-2xl p-8" style={{ border: "1px solid var(--color-border)" }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--color-text-muted)" }}>Email</label>
              <div className="relative">
                <FiMail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }} />
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input pl-10" placeholder="you@example.com" required autoComplete="email" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--color-text-muted)" }}>Password</label>
              <div className="relative">
                <FiLock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }} />
                <input type={showPw ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input pl-10 pr-10" placeholder="Min 8 characters" required autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }}>
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.98 }} type="submit"
              className="btn btn-primary w-full py-3 text-base" disabled={loading}>
              {loading ? <Spinner size="sm" /> : "Sign In"}
            </motion.button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
              Don't have an account?{" "}
              <Link to="/register" className="font-semibold transition-colors" style={{ color: "var(--color-cyan)" }}>
                Create one
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: "var(--color-text-dim)" }}>
          Demo admin: admin@nexus.com / password: admin12345
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;