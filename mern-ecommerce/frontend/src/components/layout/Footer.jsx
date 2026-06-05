import { Link } from "react-router-dom";
import { FiZap, FiGithub, FiTwitter, FiInstagram, FiLinkedin } from "react-icons/fi";

const LINKS = {
  Shop: [
    { label: "Electronics", to: "/products?category=Electronics" },
    { label: "Clothing", to: "/products?category=Clothing" },
    { label: "Sports", to: "/products?category=Sports" },
    { label: "Books", to: "/products?category=Books" },
  ],
  Company: [
    { label: "About Us", to: "/about" },
    { label: "Contact", to: "/contact" },
    { label: "Careers", to: "#" },
    { label: "Blog", to: "#" },
  ],
  Legal: [
    { label: "Privacy Policy", to: "#" },
    { label: "Terms of Service", to: "#" },
    { label: "Cookie Policy", to: "#" },
  ],
};

const Footer = () => (
  <footer style={{ background: "var(--color-surface)", borderTop: "1px solid var(--color-border)" }}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-12">
        {/* Brand */}
        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, var(--color-cyan), var(--color-violet))" }}>
              <FiZap size={16} color="#050508" />
            </div>
            <span className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
              NEXUS<span style={{ color: "var(--color-cyan)" }}>.</span>
            </span>
          </Link>
          <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--color-text-muted)", maxWidth: "280px" }}>
            Premium e-commerce experience. Curated products, uncompromising quality, delivered to your door.
          </p>
          <div className="flex items-center gap-3">
            {[FiGithub, FiTwitter, FiInstagram, FiLinkedin].map((Icon, i) => (
              <a key={i} href="#"
                className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:scale-110"
                style={{ background: "var(--color-surface-2)", border: "1px solid var(--color-border)", color: "var(--color-text-muted)" }}>
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        {/* Links */}
        {Object.entries(LINKS).map(([title, links]) => (
          <div key={title}>
            <p className="text-xs font-semibold mb-4 uppercase tracking-widest" style={{ color: "var(--color-cyan)" }}>
              {title}
            </p>
            <ul className="space-y-3">
              {links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-sm transition-colors hover:text-white"
                    style={{ color: "var(--color-text-muted)" }}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{ borderColor: "var(--color-border)" }}>
        <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>
          &copy; {new Date().getFullYear()} Nexus Shop. Built with React + Node.js.
        </p>
        <p className="text-xs" style={{ color: "var(--color-text-dim)" }}>
          Use coupon <span style={{ color: "var(--color-cyan)", fontFamily: "monospace" }}>NEXUS10</span> for 10% off
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;