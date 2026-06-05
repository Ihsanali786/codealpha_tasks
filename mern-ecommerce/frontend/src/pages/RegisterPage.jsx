import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiZap } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/ui/Spinner";
import toast from "react-hot-toast";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error("Passwords don't match"); return; }
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    const result = await register({ name: form.name, email: form.email, password: form.password });
    if (result.success) navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative"
      style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.07) 0%, transparent 60%)" }}>
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }} className="w-full max-w-md relative z-10">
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
          <h1 className="text-2xl font-black mb-2" style={{ fontFamily: "var(--font-display)" }}>Create Account</h1>
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>Join the Nexus experience</p>
        </div>

        <div className="glass rounded-2xl p-8" style={{ border: "1px solid var(--color-border)" }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { key: "name", label: "Full Name", icon: FiUser, type: "text", placeholder: "John Doe", auto: "name" },
              { key: "email", label: "Email", icon: FiMail, type: "email", placeholder: "you@example.com", auto: "email" },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--color-text-muted)" }}>{field.label}</label>
                <div className="relative">
                  <field.icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }} />
                  <input type={field.type} value={form[field.key]} autoComplete={field.auto}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    className="input pl-10" placeholder={field.placeholder} required />
                </div>
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--color-text-muted)" }}>Password</label>
              <div className="relative">
                <FiLock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }} />
                <input type={showPw ? "text" : "password"} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input pl-10 pr-10" placeholder="Min 8 characters" required autoComplete="new-password" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }}>
                  {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--color-text-muted)" }}>Confirm Password</label>
              <div className="relative">
                <FiLock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--color-text-dim)" }} />
                <input type="password" value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  className="input pl-10" placeholder="Repeat password" required autoComplete="new-password" />
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.98 }} type="submit"
              className="btn btn-primary w-full py-3 text-base mt-2" disabled={loading}>
              {loading ? <Spinner size="sm" /> : "Create Account"}
            </motion.button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: "var(--color-text-muted)" }}>
            Already have an account?{" "}
            <Link to="/login" className="font-semibold" style={{ color: "var(--color-cyan)" }}>Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;