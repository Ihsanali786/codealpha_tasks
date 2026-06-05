import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiFilter, FiX, FiGrid, FiList, FiChevronDown } from "react-icons/fi";
import { productAPI } from "../services/api";
import ProductCard from "../components/product/ProductCard";
import SkeletonCard from "../components/ui/SkeletonCard";
import { useDebounce } from "../hooks/useDebounce";

const CATEGORIES = ["Electronics","Clothing","Books","Home & Kitchen","Sports","Beauty","Toys","Gaming","Accessories","Other"];
const SORT_OPTIONS = [
  { label: "Newest", value: "-createdAt" },
  { label: "Price: Low to High", value: "price" },
  { label: "Price: High to Low", value: "-price" },
  { label: "Top Rated", value: "-ratings" },
  { label: "Most Reviews", value: "-numReviews" },
];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [sort, setSort] = useState("-createdAt");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [minRating, setMinRating] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        sort,
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(category && { category }),
        ...(priceRange.min && { minPrice: priceRange.min }),
        ...(priceRange.max && { maxPrice: priceRange.max }),
        ...(minRating && { minRating }),
        ...(inStockOnly && { inStock: "true" }),
      };
      const { data } = await productAPI.getAll(params);
      setProducts(data.products || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch {}
    finally { setLoading(false); }
  }, [page, debouncedSearch, category, sort, priceRange, minRating, inStockOnly]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { setPage(1); }, [debouncedSearch, category, sort, priceRange, minRating, inStockOnly]);

  const clearFilters = () => {
    setSearch(""); setCategory(""); setSort("-createdAt");
    setPriceRange({ min: "", max: "" }); setMinRating(""); setInStockOnly(false);
    setPage(1);
  };

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--color-cyan)" }}>Category</p>
        <div className="space-y-1">
          <button onClick={() => setCategory("")}
            className={"w-full text-left px-3 py-2 rounded-lg text-sm transition-colors " + (!category ? "font-semibold" : "")}
            style={{ background: !category ? "var(--color-cyan-dim)" : "transparent", color: !category ? "var(--color-cyan)" : "var(--color-text-muted)" }}>
            All Categories
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              className={"w-full text-left px-3 py-2 rounded-lg text-sm transition-colors " + (category === c ? "font-semibold" : "")}
              style={{ background: category === c ? "var(--color-cyan-dim)" : "transparent", color: category === c ? "var(--color-cyan)" : "var(--color-text-muted)" }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--color-cyan)" }}>Price Range</p>
        <div className="flex gap-2">
          <input type="number" placeholder="Min" value={priceRange.min}
            onChange={(e) => setPriceRange((p) => ({ ...p, min: e.target.value }))}
            className="input text-sm" />
          <input type="number" placeholder="Max" value={priceRange.max}
            onChange={(e) => setPriceRange((p) => ({ ...p, max: e.target.value }))}
            className="input text-sm" />
        </div>
      </div>

      {/* Rating */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--color-cyan)" }}>Min Rating</p>
        <div className="flex gap-2 flex-wrap">
          {[4, 3, 2, 1].map((r) => (
            <button key={r} onClick={() => setMinRating(minRating == r ? "" : r)}
              className={"px-3 py-1 rounded-lg text-sm transition-all badge"}
              style={{
                background: minRating == r ? "var(--color-cyan-dim)" : "var(--color-surface-2)",
                color: minRating == r ? "var(--color-cyan)" : "var(--color-text-muted)",
                border: "1px solid var(--color-border)",
              }}>
              {r}+ ★
            </button>
          ))}
        </div>
      </div>

      {/* In stock */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <div onClick={() => setInStockOnly(!inStockOnly)}
            className="w-10 h-6 rounded-full relative transition-colors"
            style={{ background: inStockOnly ? "var(--color-cyan)" : "var(--color-surface-2)" }}>
            <div className="w-4 h-4 rounded-full bg-white absolute top-1 transition-all"
              style={{ left: inStockOnly ? "calc(100% - 1.25rem)" : "0.25rem" }} />
          </div>
          <span className="text-sm" style={{ color: "var(--color-text-muted)" }}>In Stock Only</span>
        </label>
      </div>

      <button onClick={clearFilters} className="btn btn-ghost w-full text-sm" style={{ color: "var(--color-rose)" }}>
        Clear All Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)" }}>
            {category || "All Products"}
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {total} product{total !== 1 ? "s" : ""} found
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search */}
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input text-sm w-48 sm:w-64"
          />

          {/* Sort */}
          <div className="relative">
            <select value={sort} onChange={(e) => setSort(e.target.value)}
              className="input text-sm pr-8 appearance-none cursor-pointer">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <FiChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--color-text-muted)" }} />
          </div>

          {/* Mobile filter toggle */}
          <button onClick={() => setSidebarOpen(true)}
            className="btn btn-outline p-2.5 lg:hidden">
            <FiFilter size={16} />
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-20 glass rounded-xl p-5">
            <FilterPanel />
          </div>
        </aside>

        {/* Mobile Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-40" style={{ background: "rgba(0,0,0,0.6)" }} />
              <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 300, damping: 35 }}
                className="fixed left-0 top-0 bottom-0 z-50 w-72 p-5 overflow-y-auto"
                style={{ background: "var(--color-surface)", borderRight: "1px solid var(--color-border)" }}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold" style={{ fontFamily: "var(--font-display)" }}>Filters</h3>
                  <button onClick={() => setSidebarOpen(false)} className="btn btn-ghost p-2"><FiX /></button>
                </div>
                <FilterPanel />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array(12).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-bold mb-2">No products found</h3>
              <p style={{ color: "var(--color-text-muted)" }}>Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn btn-outline mt-6 px-6">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <AnimatePresence mode="popLayout">
                  {products.map((p) => <ProductCard key={p._id} product={p} />)}
                </AnimatePresence>
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => setPage(p)}
                      className={"w-9 h-9 rounded-lg text-sm font-semibold transition-all " + (page === p ? "btn-primary" : "")}
                      style={page !== p ? { background: "var(--color-surface-2)", border: "1px solid var(--color-border)" } : {}}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;