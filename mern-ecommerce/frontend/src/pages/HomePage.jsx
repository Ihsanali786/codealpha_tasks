import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowRight, FiStar, FiShield, FiTruck, FiRefreshCw, FiZap } from "react-icons/fi";
import { productAPI } from "../services/api";
import ProductCard from "../components/product/ProductCard";
import SkeletonCard from "../components/ui/SkeletonCard";
import Spinner from "../components/ui/Spinner";

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = [
  { name: "Electronics", icon: "⚡", color: "var(--color-cyan)", bg: "var(--color-cyan-dim)" },
  { name: "Clothing",    icon: "👔", color: "#f59e0b",          bg: "rgba(245,158,11,0.1)"  },
  { name: "Sports",      icon: "🏃", color: "#10b981",          bg: "rgba(16,185,129,0.1)"  },
  { name: "Books",       icon: "📚", color: "#8b5cf6",          bg: "var(--color-violet-dim)"},
  { name: "Gaming",      icon: "🎮", color: "#f43f5e",          bg: "rgba(244,63,94,0.1)"   },
  { name: "Beauty",      icon: "✨", color: "#ec4899",          bg: "rgba(236,72,153,0.1)"  },
];

const PERKS = [
  { icon: FiTruck,     title: "Free Shipping",   desc: "On orders over $50"       },
  { icon: FiShield,    title: "Secure Payments",  desc: "100% protected checkout"  },
  { icon: FiRefreshCw, title: "Easy Returns",     desc: "30-day return policy"     },
  { icon: FiStar,      title: "Top Rated",        desc: "Curated quality products" },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    productAPI.getFeatured().then(({ data }) => {
      setFeatured(data.products || []);
      setLoading(false);
    }).catch(() => setLoading(false));

    // GSAP scroll animations
    gsap.fromTo(".perk-card", { y: 40, opacity: 0 }, {
      y: 0, opacity: 1, stagger: 0.12, duration: 0.7,
      scrollTrigger: { trigger: ".perks-section", start: "top 80%" },
    });
    gsap.fromTo(".category-card", { y: 30, opacity: 0, scale: 0.95 }, {
      y: 0, opacity: 1, scale: 1, stagger: 0.08, duration: 0.5,
      scrollTrigger: { trigger: ".categories-section", start: "top 80%" },
    });

    return () => ScrollTrigger.getAll().forEach((t) => t.kill());
  }, []);

  return (
    <div style={{ background: "var(--color-bg)" }}>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated background gradient */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 animate-gradient"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% -20%, rgba(99,231,255,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 80%, rgba(139,92,246,0.08) 0%, transparent 60%)",
            }}
          />
          {/* Grid */}
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }} />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6"
          >
            <span className="section-label">
              <FiZap size={10} />
              Next-Gen Shopping Experience
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl sm:text-7xl lg:text-8xl font-black mb-6 leading-none"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em" }}
          >
            Shop the
            <br />
            <span className="gradient-text text-glow">Future</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="text-lg sm:text-xl max-w-xl mx-auto mb-10 leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            Curated premium products with lightning-fast delivery. The shopping experience you deserve.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link to="/products" className="btn btn-primary px-8 py-3.5 text-base">
              Shop Now <FiArrowRight />
            </Link>
            <Link to="/about" className="btn btn-outline px-8 py-3.5 text-base">
              Learn More
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap justify-center gap-8 mt-14"
          >
            {[["50K+", "Products"], ["200K+", "Happy Customers"], ["4.9★", "Average Rating"]].map(([val, label]) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-black" style={{ fontFamily: "var(--font-display)", color: "var(--color-cyan)" }}>{val}</p>
                <p className="text-xs mt-1" style={{ color: "var(--color-text-dim)" }}>{label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        >
          <div className="w-px h-8" style={{ background: "linear-gradient(to bottom, transparent, var(--color-cyan))" }} />
          <div className="w-1 h-1 rounded-full" style={{ background: "var(--color-cyan)" }} />
        </motion.div>
      </section>

      {/* ── Perks ─────────────────────────────────────────────────────── */}
      <section className="perks-section py-12 px-4"
        style={{ borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)", background: "var(--color-surface)" }}>
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-6">
          {PERKS.map((perk) => (
            <div key={perk.title} className="perk-card flex items-center gap-3 p-4 rounded-xl"
              style={{ background: "var(--color-surface-2)" }}>
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "var(--color-cyan-dim)" }}>
                <perk.icon size={18} style={{ color: "var(--color-cyan)" }} />
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>{perk.title}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-text-muted)" }}>{perk.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────────────────── */}
      <section className="categories-section py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <span className="section-label mb-4 inline-flex">Shop by Category</span>
            <h2 className="text-3xl sm:text-4xl font-black mt-4" style={{ fontFamily: "var(--font-display)" }}>
              What are you looking for?
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={"/products?category=" + cat.name}
                className="category-card group flex flex-col items-center gap-3 p-5 rounded-xl transition-all duration-300"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = cat.color;
                  e.currentTarget.style.background = cat.bg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-border)";
                  e.currentTarget.style.background = "var(--color-surface)";
                }}
              >
                <span className="text-3xl">{cat.icon}</span>
                <span className="text-xs font-semibold text-center" style={{ fontFamily: "var(--font-display)", color: "var(--color-text-muted)" }}>
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ──────────────────────────────────────────── */}
      <section className="py-20 px-4" style={{ background: "var(--color-surface)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="section-label mb-3 inline-flex">Featured</span>
              <h2 className="text-3xl sm:text-4xl font-black mt-3" style={{ fontFamily: "var(--font-display)" }}>
                Handpicked for You
              </h2>
            </div>
            <Link to="/products" className="btn btn-outline px-5 py-2.5 text-sm hidden sm:flex">
              View All <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          <div className="text-center mt-10 sm:hidden">
            <Link to="/products" className="btn btn-outline px-6">View All Products</Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            whileInView={{ opacity: 1, y: 0 }}
            initial={{ opacity: 0, y: 30 }}
            viewport={{ once: true }}
            className="relative rounded-2xl p-10 sm:p-16 text-center overflow-hidden"
            style={{
              background: "linear-gradient(135deg, rgba(99,231,255,0.1) 0%, rgba(139,92,246,0.1) 100%)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div className="absolute inset-0 animate-gradient"
              style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(99,231,255,0.15) 0%, transparent 70%)" }} />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-5xl font-black mb-4" style={{ fontFamily: "var(--font-display)" }}>
                Your First Order?
              </h2>
              <p className="mb-2" style={{ color: "var(--color-text-muted)" }}>
                Use code{" "}
                <span className="font-mono font-bold px-2 py-0.5 rounded"
                  style={{ background: "var(--color-cyan-dim)", color: "var(--color-cyan)" }}>
                  NEXUS10
                </span>{" "}
                for 10% off
              </p>
              <p className="text-sm mb-8" style={{ color: "var(--color-text-dim)" }}>Free shipping on orders over $50</p>
              <Link to="/products" className="btn btn-primary px-10 py-3.5 text-base">
                Start Shopping <FiArrowRight />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;