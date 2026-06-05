import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { FiHeart, FiShoppingCart, FiEye, FiStar } from "react-icons/fi";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { formatPrice, calcDiscountedPrice } from "../../utils/helpers";

const ProductCard = ({ product, index = 0 }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useAuth();

  const [imgLoaded,  setImgLoaded]  = useState(false);
  const [imgError,   setImgError]   = useState(false);
  const [adding,     setAdding]     = useState(false);
  const [wishlisting,setWishlisting]= useState(false);
  const [hovered,   setHovered]    = useState(false);

  const cardRef = useRef(null);
  const mouseX  = useMotionValue(0);
  const mouseY  = useMotionValue(0);

  // Tilt effect
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4, -4]), { stiffness: 200, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4, 4]), { stiffness: 200, damping: 30 });

  // Glow position
  const glowX = useTransform(mouseX, [-0.5, 0.5], ["0%", "100%"]);
  const glowY = useTransform(mouseY, [-0.5, 0.5], ["0%", "100%"]);

  const inWishlist = isInWishlist(product._id);
  const finalPrice = calcDiscountedPrice(product.price, product.discount);
  const hasDiscount = product.discount > 0;
  const isOutOfStock = product.stock === 0;

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || adding) return;
    setAdding(true);
    await addToCart(product._id, 1);
    setAdding(false);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (wishlisting) return;
    setWishlisting(true);
    await toggleWishlist(product._id);
    setWishlisting(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: 0.5,
        delay: index * 0.06,
        ease: [0.34, 1.56, 0.64, 1],
      }}
    >
      <motion.div
        ref={cardRef}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          transformPerspective: 1000,
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="product-card relative"
      >
        {/* Dynamic cursor glow */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 transition-opacity duration-400 z-0"
          style={{
            background: `radial-gradient(circle at ${glowX} ${glowY}, rgba(99,231,255,0.1) 0%, transparent 60%)`,
          }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        />

        {/* ── Image Area ── */}
        <div
          className="relative overflow-hidden"
          style={{
            aspectRatio: "1 / 1",
            background: "var(--color-surface-2)",
          }}
        >
          {/* Skeleton */}
          {!imgLoaded && !imgError && (
            <div className="absolute inset-0 skeleton" />
          )}

          {!imgError ? (
            <motion.img
              src={product.images[0]?.url}
              alt={product.images[0]?.alt || product.name}
              onLoad={() => setImgLoaded(true)}
              onError={() => { setImgError(true); setImgLoaded(true); }}
              animate={{ scale: hovered ? 1.07 : 1 }}
              transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="w-full h-full object-cover"
              style={{ opacity: imgLoaded ? 1 : 0, transition: "opacity 0.4s ease" }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FiEye size={36} style={{ color: "var(--color-text-dim)" }} />
            </div>
          )}

          {/* Image overlay on hover */}
          <motion.div
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(to top, rgba(3,3,10,0.8) 0%, transparent 60%)",
            }}
          />

          {/* ── Badges ── */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {hasDiscount && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500 }}
                className="badge"
                style={{
                  background: "var(--color-rose)",
                  color: "white",
                  boxShadow: "0 0 15px var(--color-rose-dim)",
                }}
              >
                -{product.discount}%
              </motion.span>
            )}
            {product.isFeatured && (
              <span
                className="badge"
                style={{
                  background: "rgba(245,158,11,0.9)",
                  color: "white",
                  backdropFilter: "blur(4px)",
                }}
              >
                ★ Featured
              </span>
            )}
            {isOutOfStock && (
              <span
                className="badge"
                style={{
                  background: "rgba(0,0,0,0.8)",
                  color: "var(--color-text-muted)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid var(--color-border)",
                }}
              >
                Sold Out
              </span>
            )}
          </div>

          {/* ── Action Buttons (appear on hover) ── */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
            {/* Wishlist */}
            <motion.button
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : 10 }}
              transition={{ duration: 0.2, delay: 0 }}
              whileTap={{ scale: 0.85 }}
              onClick={handleWishlist}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
              style={{
                background: "rgba(3, 3, 10, 0.85)",
                border: inWishlist
                  ? "1px solid var(--color-rose)"
                  : "1px solid var(--color-border)",
                backdropFilter: "blur(10px)",
                color: inWishlist ? "var(--color-rose)" : "var(--color-text-muted)",
                boxShadow: inWishlist ? "0 0 15px var(--color-rose-dim)" : "none",
              }}
              aria-label="Wishlist"
            >
              <motion.div
                animate={{ scale: wishlisting ? 0.7 : 1 }}
                transition={{ type: "spring", stiffness: 500 }}
              >
                <FiHeart
                  size={15}
                  fill={inWishlist ? "currentColor" : "none"}
                />
              </motion.div>
            </motion.button>

            {/* Quick view */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: hovered ? 1 : 0, x: hovered ? 0 : 10 }}
              transition={{ duration: 0.2, delay: 0.05 }}
            >
              <Link
                to={"/products/" + product._id}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  background: "rgba(3, 3, 10, 0.85)",
                  border: "1px solid var(--color-border)",
                  backdropFilter: "blur(10px)",
                  color: "var(--color-text-muted)",
                }}
                aria-label="View product"
                onClick={(e) => e.stopPropagation()}
              >
                <FiEye size={15} />
              </Link>
            </motion.div>
          </div>

          {/* ── Add to Cart (appears over image on hover) ── */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: hovered ? 0 : 20, opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-3 left-3 right-3 z-10"
          >
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleAddToCart}
              disabled={isOutOfStock || adding}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
              style={{
                background: isOutOfStock
                  ? "var(--color-surface-2)"
                  : "linear-gradient(135deg, var(--color-cyan), #0ea5e9)",
                color: isOutOfStock ? "var(--color-text-dim)" : "#03030a",
                fontFamily: "var(--font-display)",
                backdropFilter: "blur(10px)",
                boxShadow: isOutOfStock ? "none" : "0 0 20px var(--color-cyan-dim)",
              }}
            >
              {adding ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 rounded-full border-2"
                  style={{
                    borderColor: "rgba(3,3,10,0.3)",
                    borderTopColor: "#03030a",
                  }}
                />
              ) : (
                <>
                  <FiShoppingCart size={14} />
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </>
              )}
            </motion.button>
          </motion.div>
        </div>

        {/* ── Product Info ── */}
        <Link to={"/products/" + product._id} className="block p-4 relative z-10">
          <p
            className="text-xs font-semibold mb-1.5 uppercase tracking-wider"
            style={{ color: "var(--color-text-dim)" }}
          >
            {product.brand}
          </p>

          <h3
            className="text-sm font-bold mb-2.5 line-clamp-2 leading-snug"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-text)",
              transition: "color 0.2s",
            }}
          >
            {product.name}
          </h3>

          {/* Stars */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }, (_, i) => (
                <FiStar
                  key={i}
                  size={11}
                  style={{
                    color: i < Math.round(product.ratings) ? "#f59e0b" : "var(--color-text-dim)",
                    fill: i < Math.round(product.ratings) ? "#f59e0b" : "none",
                  }}
                />
              ))}
            </div>
            <span
              className="text-xs"
              style={{ color: "var(--color-text-dim)" }}
            >
              ({product.numReviews})
            </span>
          </div>

          {/* Price Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span
                className="text-lg font-black"
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--color-cyan)",
                  textShadow: hovered ? "0 0 20px var(--color-cyan-glow)" : "none",
                  transition: "text-shadow 0.3s",
                }}
              >
                {formatPrice(finalPrice)}
              </span>
              {hasDiscount && (
                <span
                  className="text-xs line-through"
                  style={{ color: "var(--color-text-dim)" }}
                >
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Stock indicator */}
            {!isOutOfStock && product.stock <= 5 && (
              <span
                className="text-xs font-semibold"
                style={{ color: "#f59e0b" }}
              >
                {product.stock} left
              </span>
            )}
          </div>
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default ProductCard;