import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const NotFoundPage = () => (
  <div className="min-h-[70vh] flex items-center justify-center px-4">
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="text-center max-w-md"
    >
      <div className="text-6xl mb-4">404</div>
      <h1 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)" }}>
        Page not found
      </h1>
      <p className="mt-3 text-sm" style={{ color: "var(--color-text-muted)" }}>
        The page you’re looking for doesn’t exist or was moved.
      </p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Link to="/" className="btn btn-primary px-6">
          Go Home
        </Link>
        <Link
          to="/products"
          className="btn btn-outline px-6"
          style={{ borderColor: "var(--color-border)" }}
        >
          Browse Products
        </Link>
      </div>
    </motion.div>
  </div>
);

export default NotFoundPage;

