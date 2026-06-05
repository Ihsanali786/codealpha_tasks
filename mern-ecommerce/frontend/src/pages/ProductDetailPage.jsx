import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiShoppingCart, FiHeart, FiShare2, FiCheck, FiTruck, FiShield, FiArrowLeft } from "react-icons/fi";
import { productAPI, reviewAPI } from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import StarRating from "../components/ui/StarRating";
import ProductCard from "../components/product/ProductCard";
import Spinner from "../components/ui/Spinner";
import { formatPrice, formatDate, calcDiscountedPrice } from "../utils/helpers";
import toast from "react-hot-toast";

const ProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user, isInWishlist, toggleWishlist } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const [productRes, relatedRes] = await Promise.all([
          productAPI.getOne(id),
          productAPI.getRelated(id),
        ]);
        setProduct(productRes.data.product);
        setRelated(relatedRes.data.products || []);
      } catch { toast.error("Product not found"); }
      finally { setLoading(false); }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product._id, quantity, selectedVariants);
    setAdding(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error("Please login to review"); return; }
    setSubmittingReview(true);
    try {
      await reviewAPI.add({ product: product._id, ...reviewForm });
      toast.success("Review submitted!");
      const { data } = await productAPI.getOne(id);
      setProduct(data.product);
      setReviewForm({ rating: 5, title: "", comment: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    } finally { setSubmittingReview(false); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-xl">Product not found</p>
      <Link to="/products" className="btn btn-primary">Back to Shop</Link>
    </div>
  );

  const finalPrice = calcDiscountedPrice(product.price, product.discount);
  const inWishlist = isInWishlist(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8 text-sm" style={{ color: "var(--color-text-muted)" }}>
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-white transition-colors">Products</Link>
        <span>/</span>
        <Link to={"/products?category=" + product.category} className="hover:text-white transition-colors">{product.category}</Link>
        <span>/</span>
        <span className="truncate max-w-xs" style={{ color: "var(--color-text)" }}>{product.name}</span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
        {/* Image Gallery */}
        <div className="space-y-4">
          <motion.div
            className="relative aspect-square rounded-2xl overflow-hidden"
            style={{ background: "var(--color-surface-2)" }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={product.images[activeImage]?.url}
                alt={product.images[activeImage]?.alt || product.name}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            {product.discount > 0 && (
              <div className="absolute top-4 left-4">
                <span className="badge" style={{ background: "var(--color-rose)", color: "white", fontSize: "0.85rem", padding: "0.3rem 0.8rem" }}>
                  -{product.discount}% OFF
                </span>
              </div>
            )}
          </motion.div>

          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)}
                  className="flex-1 aspect-square rounded-xl overflow-hidden transition-all"
                  style={{
                    border: activeImage === i ? "2px solid var(--color-cyan)" : "2px solid var(--color-border)",
                    boxShadow: activeImage === i ? "0 0 15px var(--color-cyan-dim)" : "none",
                  }}>
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <p className="text-sm mb-2" style={{ color: "var(--color-text-dim)" }}>{product.brand}</p>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 leading-tight" style={{ fontFamily: "var(--font-display)" }}>
            {product.name}
          </h1>

          <div className="flex items-center gap-3 mb-6">
            <StarRating rating={product.ratings} numReviews={product.numReviews} size="md" />
            <span className="text-sm" style={{ color: "var(--color-text-dim)" }}>SKU: {product.sku || "N/A"}</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-black text-glow" style={{ color: "var(--color-cyan)", fontFamily: "var(--font-display)" }}>
              {formatPrice(finalPrice)}
            </span>
            {product.discount > 0 && (
              <span className="text-xl line-through" style={{ color: "var(--color-text-dim)" }}>
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <p className="text-sm mb-6 leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
            {product.shortDescription || product.description?.slice(0, 150) + "..."}
          </p>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-2 h-2 rounded-full" style={{ background: product.stock > 0 ? "var(--color-emerald)" : "var(--color-rose)" }} />
            <span className="text-sm font-medium" style={{ color: product.stock > 0 ? "var(--color-emerald)" : "var(--color-rose)" }}>
              {product.stock > 10 ? "In Stock" : product.stock > 0 ? "Only " + product.stock + " left!" : "Out of Stock"}
            </span>
          </div>

          {/* Variants */}
          {product.variants?.map((variant) => (
            <div key={variant.name} className="mb-5">
              <p className="text-sm font-semibold mb-2" style={{ fontFamily: "var(--font-display)" }}>
                {variant.name}:
                <span className="ml-2 font-normal" style={{ color: "var(--color-cyan)" }}>
                  {selectedVariants[variant.name] || "Select"}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((opt) => (
                  <button key={opt} onClick={() => setSelectedVariants((s) => ({ ...s, [variant.name]: opt }))}
                    className="px-3 py-1.5 rounded-lg text-sm transition-all"
                    style={{
                      background: selectedVariants[variant.name] === opt ? "var(--color-cyan-dim)" : "var(--color-surface-2)",
                      border: selectedVariants[variant.name] === opt ? "1px solid var(--color-cyan)" : "1px solid var(--color-border)",
                      color: selectedVariants[variant.name] === opt ? "var(--color-cyan)" : "var(--color-text-muted)",
                    }}>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <p className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>Quantity:</p>
            <div className="flex items-center rounded-xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 flex items-center justify-center text-lg transition-colors hover:bg-white/5">
                –
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="w-10 h-10 flex items-center justify-center text-lg transition-colors hover:bg-white/5">
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-8">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
              className="btn btn-primary flex-1 py-3.5 text-base disabled:opacity-40"
            >
              {adding ? <Spinner size="sm" /> : <><FiShoppingCart /> Add to Cart</>}
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => toggleWishlist(product._id)}
              className="btn p-3.5 rounded-xl transition-all"
              style={{
                background: inWishlist ? "rgba(244,63,94,0.1)" : "var(--color-surface-2)",
                border: inWishlist ? "1px solid var(--color-rose)" : "1px solid var(--color-border)",
                color: inWishlist ? "var(--color-rose)" : "var(--color-text-muted)",
              }}>
              <FiHeart fill={inWishlist ? "currentColor" : "none"} />
            </motion.button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: FiTruck,  text: "Free shipping over $50" },
              { icon: FiShield, text: "Secure checkout" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 p-3 rounded-xl"
                style={{ background: "var(--color-surface-2)" }}>
                <item.icon size={15} style={{ color: "var(--color-cyan)" }} />
                <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-16">
        <div className="flex gap-1 mb-8 border-b" style={{ borderColor: "var(--color-border)" }}>
          {["description", "reviews"].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="px-5 py-3 text-sm font-semibold capitalize transition-all relative"
              style={{ color: activeTab === tab ? "var(--color-cyan)" : "var(--color-text-muted)" }}>
              {tab === "reviews" ? "Reviews (" + product.numReviews + ")" : "Description"}
              {activeTab === tab && (
                <motion.div layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5"
                  style={{ background: "var(--color-cyan)" }} />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "description" ? (
            <motion.div key="desc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <p className="leading-relaxed" style={{ color: "var(--color-text-muted)" }}>
                {product.description}
              </p>
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6">
                  {product.tags.map((tag) => (
                    <span key={tag} className="badge" style={{ background: "var(--color-surface-2)", color: "var(--color-text-muted)", border: "1px solid var(--color-border)" }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* Review Form */}
              {user && (
                <form onSubmit={handleReviewSubmit} className="mb-10 p-6 rounded-xl"
                  style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
                  <h3 className="font-bold mb-5" style={{ fontFamily: "var(--font-display)" }}>Write a Review</h3>
                  <div className="mb-4">
                    <label className="block text-sm mb-2" style={{ color: "var(--color-text-muted)" }}>Rating</label>
                    <StarRating rating={reviewForm.rating} interactive size="lg"
                      onRate={(r) => setReviewForm((f) => ({ ...f, rating: r }))} />
                  </div>
                  <input value={reviewForm.title} onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Review title (optional)" className="input mb-3 text-sm" />
                  <textarea value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                    placeholder="Share your experience..." className="input mb-4 text-sm" rows={4} required />
                  <button type="submit" className="btn btn-primary px-6" disabled={submittingReview}>
                    {submittingReview ? <Spinner size="sm" /> : "Submit Review"}
                  </button>
                </form>
              )}

              {/* Reviews list */}
              {product.reviews?.length === 0 ? (
                <p className="text-center py-12" style={{ color: "var(--color-text-muted)" }}>
                  No reviews yet. Be the first!
                </p>
              ) : (
                <div className="space-y-5">
                  {product.reviews?.map((review) => (
                    <div key={review._id} className="p-5 rounded-xl"
                      style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)" }}>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
                          style={{ background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))", color: "#050508" }}>
                          {review.user?.name?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{review.user?.name || "User"}</p>
                          <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>{formatDate(review.createdAt)}</p>
                        </div>
                        <div className="ml-auto"><StarRating rating={review.rating} size="sm" /></div>
                      </div>
                      {review.title && <p className="font-semibold text-sm mb-1">{review.title}</p>}
                      <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>{review.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-black mb-8" style={{ fontFamily: "var(--font-display)" }}>You May Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;