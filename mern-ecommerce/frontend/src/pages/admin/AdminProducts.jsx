import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiPlus, FiEdit, FiTrash2, FiX, FiSearch } from "react-icons/fi";
import { productAPI } from "../../services/api";
import Spinner from "../../components/ui/Spinner";
import { formatPrice } from "../../utils/helpers";
import toast from "react-hot-toast";

const CATEGORIES = [
  "Electronics","Clothing","Books","Home & Kitchen",
  "Sports","Beauty","Toys","Gaming","Accessories","Other",
];

const EMPTY_FORM = {
  name: "", description: "", shortDescription: "", price: "",
  originalPrice: "", discount: "0", category: "Electronics",
  brand: "", stock: "", tags: "", isFeatured: false, isPublished: true,
  images: [{ url: "", alt: "" }],
  variants: [],
};

const AdminProducts = () => {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [search, setSearch]       = useState("");
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [total, setTotal]         = useState(0);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await productAPI.getAll({
        page,
        limit: 15,
        ...(search && { search }),
      });
      setProducts(data.products || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch {
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditing(product._id);
    setForm({
      name:             product.name || "",
      description:      product.description || "",
      shortDescription: product.shortDescription || "",
      price:            product.price || "",
      originalPrice:    product.originalPrice || "",
      discount:         product.discount || "0",
      category:         product.category || "Electronics",
      brand:            product.brand || "",
      stock:            product.stock || "",
      tags:             (product.tags || []).join(", "),
      isFeatured:       product.isFeatured || false,
      isPublished:      product.isPublished !== false,
      images:           product.images?.length
        ? product.images
        : [{ url: "", alt: "" }],
      variants:         product.variants || [],
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price:         Number(form.price),
        originalPrice: Number(form.originalPrice) || undefined,
        discount:      Number(form.discount),
        stock:         Number(form.stock),
        tags:          form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        images:        form.images.filter((img) => img.url),
      };

      if (editing) {
        await productAPI.update(editing, payload);
        toast.success("Product updated!");
      } else {
        await productAPI.create(payload);
        toast.success("Product created!");
      }

      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm("Delete \"" + name + "\"? This cannot be undone.")) return;
    try {
      await productAPI.delete(id);
      toast.success("Product deleted");
      fetchProducts();
    } catch {
      toast.error("Delete failed");
    }
  };

  const updateImage = (index, field, value) => {
    const imgs = [...form.images];
    imgs[index] = { ...imgs[index], [field]: value };
    setForm({ ...form, images: imgs });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ fontFamily: "var(--font-display)" }}>
            Products
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {total} total products
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <FiSearch
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--color-text-dim)" }}
            />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products..."
              className="input text-sm pl-9 w-52"
            />
          </div>
          <button onClick={openCreate} className="btn btn-primary px-4 py-2.5 text-sm">
            <FiPlus size={15} /> Add Product
          </button>
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
        }}
      >
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--color-border)" }}>
                  {["Product","Category","Price","Stock","Status","Actions"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--color-text-dim)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p._id}
                    className="hover:bg-white/2 transition-colors"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]?.url}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                          style={{ background: "var(--color-surface-2)" }}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold truncate max-w-[180px]">{p.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: "var(--color-text-dim)" }}>
                            {p.brand}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="badge"
                        style={{
                          background: "var(--color-cyan-dim)",
                          color: "var(--color-cyan)",
                        }}
                      >
                        {p.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold" style={{ color: "var(--color-cyan)" }}>
                        {formatPrice(
                          p.discount > 0
                            ? p.price * (1 - p.discount / 100)
                            : p.price
                        )}
                      </p>
                      {p.discount > 0 && (
                        <p
                          className="text-xs line-through"
                          style={{ color: "var(--color-text-dim)" }}
                        >
                          {formatPrice(p.price)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="font-semibold"
                        style={{
                          color:
                            p.stock === 0
                              ? "var(--color-rose)"
                              : p.stock <= 5
                              ? "#f59e0b"
                              : "var(--color-emerald)",
                        }}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className="badge w-fit"
                          style={{
                            background: p.isPublished
                              ? "rgba(16,185,129,0.1)"
                              : "rgba(244,63,94,0.1)",
                            color: p.isPublished
                              ? "var(--color-emerald)"
                              : "var(--color-rose)",
                          }}
                        >
                          {p.isPublished ? "Published" : "Draft"}
                        </span>
                        {p.isFeatured && (
                          <span
                            className="badge w-fit"
                            style={{
                              background: "rgba(245,158,11,0.1)",
                              color: "#f59e0b",
                            }}
                          >
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg transition-colors hover:bg-white/5"
                          style={{ color: "var(--color-cyan)" }}
                        >
                          <FiEdit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id, p.name)}
                          className="p-2 rounded-lg transition-colors hover:bg-red-500/10"
                          style={{ color: "var(--color-rose)" }}
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div
            className="flex justify-center gap-2 p-4 border-t"
            style={{ borderColor: "var(--color-border)" }}
          >
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-8 h-8 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background:
                    page === p ? "var(--color-cyan)" : "var(--color-surface-2)",
                  color: page === p ? "#050508" : "var(--color-text-muted)",
                  border: "1px solid var(--color-border)",
                }}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 z-50"
              style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div
                className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl"
                style={{
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border)",
                }}
              >
                {/* Modal header */}
                <div
                  className="flex items-center justify-between px-6 py-4 border-b sticky top-0"
                  style={{
                    background: "var(--color-surface)",
                    borderColor: "var(--color-border)",
                    zIndex: 10,
                  }}
                >
                  <h2
                    className="font-bold text-lg"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {editing ? "Edit Product" : "New Product"}
                  </h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn btn-ghost p-2 rounded-lg"
                  >
                    <FiX />
                  </button>
                </div>

                {/* Modal form */}
                <form onSubmit={handleSave} className="p-6 space-y-5">
                  {/* Basic info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Product Name *
                      </label>
                      <input
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="input text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Category *
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="input text-sm"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Brand
                      </label>
                      <input
                        value={form.brand}
                        onChange={(e) => setForm({ ...form, brand: e.target.value })}
                        className="input text-sm"
                        placeholder="e.g. Apple"
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Price ($) *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        className="input text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Discount (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={form.discount}
                        onChange={(e) => setForm({ ...form, discount: e.target.value })}
                        className="input text-sm"
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Stock *
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: e.target.value })}
                        className="input text-sm"
                        required
                      />
                    </div>

                    <div>
                      <label
                        className="block text-xs font-medium mb-1.5"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Tags (comma separated)
                      </label>
                      <input
                        value={form.tags}
                        onChange={(e) => setForm({ ...form, tags: e.target.value })}
                        className="input text-sm"
                        placeholder="apple, laptop, m3"
                      />
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div>
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Short Description
                    </label>
                    <input
                      value={form.shortDescription}
                      onChange={(e) =>
                        setForm({ ...form, shortDescription: e.target.value })
                      }
                      className="input text-sm"
                      placeholder="One-line description"
                    />
                  </div>

                  <div>
                    <label
                      className="block text-xs font-medium mb-1.5"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Full Description *
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      className="input text-sm"
                      rows={4}
                      required
                    />
                  </div>

                  {/* Images */}
                  <div>
                    <label
                      className="block text-xs font-medium mb-2"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Images
                    </label>
                    {form.images.map((img, i) => (
                      <div key={i} className="flex gap-2 mb-2">
                        <input
                          value={img.url}
                          onChange={(e) => updateImage(i, "url", e.target.value)}
                          placeholder="Image URL"
                          className="input text-sm flex-1"
                        />
                        <input
                          value={img.alt}
                          onChange={(e) => updateImage(i, "alt", e.target.value)}
                          placeholder="Alt text"
                          className="input text-sm w-32"
                        />
                        {form.images.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                images: form.images.filter((_, idx) => idx !== i),
                              })
                            }
                            className="p-2 rounded-lg"
                            style={{ color: "var(--color-rose)" }}
                          >
                            <FiX size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          images: [...form.images, { url: "", alt: "" }],
                        })
                      }
                      className="btn btn-ghost text-xs px-3 py-1.5"
                      style={{ color: "var(--color-cyan)" }}
                    >
                      + Add Image
                    </button>
                  </div>

                  {/* Toggles */}
                  <div className="flex flex-wrap gap-6">
                    {[
                      { key: "isFeatured",  label: "Featured Product" },
                      { key: "isPublished", label: "Published"        },
                    ].map((toggle) => (
                      <label
                        key={toggle.key}
                        className="flex items-center gap-3 cursor-pointer"
                      >
                        <div
                          onClick={() =>
                            setForm({ ...form, [toggle.key]: !form[toggle.key] })
                          }
                          className="w-10 h-6 rounded-full relative transition-colors"
                          style={{
                            background: form[toggle.key]
                              ? "var(--color-cyan)"
                              : "var(--color-surface-2)",
                            border: "1px solid var(--color-border)",
                          }}
                        >
                          <div
                            className="w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all"
                            style={{
                              left: form[toggle.key]
                                ? "calc(100% - 1.25rem)"
                                : "0.25rem",
                            }}
                          />
                        </div>
                        <span
                          className="text-sm"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {toggle.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="btn btn-primary flex-1 py-2.5"
                      disabled={saving}
                    >
                      {saving ? (
                        <Spinner size="sm" />
                      ) : editing ? (
                        "Save Changes"
                      ) : (
                        "Create Product"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="btn btn-ghost px-6 py-2.5"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminProducts;