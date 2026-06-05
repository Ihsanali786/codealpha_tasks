import { Link } from "react-router-dom";
import { FiGithub, FiTwitter, FiInstagram } from "react-icons/fi";

const Footer = () => (
  <footer className="bg-gray-900 text-gray-300 mt-16">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-white mb-3">🛒 ShopZone</h2>
          <p className="text-gray-400 text-sm leading-relaxed">Your one-stop shop for everything. Quality products, unbeatable prices.</p>
        </div>
        <div>
          <h3 className="font-bold text-white mb-3">Shop</h3>
          <ul className="space-y-2 text-sm">
            {["Electronics", "Clothing", "Books", "Sports"].map((c) => (
              <li key={c}><Link to={`/?category=${c}`} className="hover:text-white transition">{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-white mb-3">Account</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white transition">Login</Link></li>
            <li><Link to="/register" className="hover:text-white transition">Register</Link></li>
            <li><Link to="/orders" className="hover:text-white transition">My Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition">Wishlist</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-white mb-3">Connect</h3>
          <div className="flex gap-3">
            <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition"><FiGithub /></a>
            <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition"><FiTwitter /></a>
            <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition"><FiInstagram /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
        <p>© 2024 ShopZone. Built with ❤️ using MERN Stack.</p>
      </div>
    </div>
  </footer>
);

export default Footer;