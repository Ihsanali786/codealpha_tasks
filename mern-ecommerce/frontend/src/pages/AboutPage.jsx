import { motion } from "framer-motion";

const AboutPage = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <h1 className="text-3xl font-black" style={{ fontFamily: "var(--font-display)" }}>
        About
      </h1>
      <p className="mt-3 text-sm leading-7" style={{ color: "var(--color-text-muted)" }}>
        Welcome to NEXUS. We’re building a modern, fast, and secure shopping experience with curated products,
        transparent pricing, and smooth checkout.
      </p>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: "Quality First", desc: "Carefully selected items and reliable fulfillment." },
          { title: "Secure Payments", desc: "Best‑practice security across the platform." },
          { title: "Fast Support", desc: "We’re here to help with orders and returns." },
        ].map((c) => (
          <div
            key={c.title}
            className="glass rounded-2xl p-5"
            style={{ border: "1px solid var(--color-border)" }}
          >
            <div className="text-sm font-black" style={{ fontFamily: "var(--font-display)" }}>
              {c.title}
            </div>
            <div className="text-sm mt-2 leading-6" style={{ color: "var(--color-text-muted)" }}>
              {c.desc}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  </div>
);

export default AboutPage;

