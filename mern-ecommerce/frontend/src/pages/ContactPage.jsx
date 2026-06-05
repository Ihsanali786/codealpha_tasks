import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

const ContactPage = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      toast.success("Message sent! (Demo)");
      setForm({ name: "", email: "", message: "" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <h1 className="text-3xl font-black" style={{ fontFamily: "var(--font-display)" }}>
          Contact
        </h1>
        <p className="mt-3 text-sm leading-7" style={{ color: "var(--color-text-muted)" }}>
          Have a question about an order or a product? Send us a message and we’ll get back to you.
        </p>

        <form onSubmit={onSubmit} className="mt-8 glass rounded-2xl p-6" style={{ border: "1px solid var(--color-border)" }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-dim)" }}>
                Name
              </label>
              <input value={form.name} onChange={onChange("name")} className="input mt-2 w-full" placeholder="Your name" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-dim)" }}>
                Email
              </label>
              <input value={form.email} onChange={onChange("email")} className="input mt-2 w-full" placeholder="you@example.com" />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-text-dim)" }}>
              Message
            </label>
            <textarea
              value={form.message}
              onChange={onChange("message")}
              rows={6}
              className="input mt-2 w-full"
              placeholder="How can we help?"
              style={{ resize: "vertical" }}
            />
          </div>

          <div className="mt-6 flex items-center justify-end">
            <button className="btn btn-primary px-6" disabled={submitting}>
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ContactPage;

