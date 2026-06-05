import { Link } from "react-router-dom";
import { FiShoppingCart, FiHeart, FiStar } from "react-icons/fi";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import toast from "react-hot-toast";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const toggleWishlist = async (e) => {
    e.preventDefault();
    if (!user) { toast.error("Please login to use wishlist"); return; }
    try {
      await api.put(`/users/wishlist/${product._id}`);
      toast.success("Wishlist updated ❤️");
    } catch (err) {
      toast.error("Failed to update wishlist");
    }
  };

  return (
    <div className="card group overflow-hidden flex flex-col">
      {/* Image */}
      <div className="relative overflow-hidden aspect-square">
        <Link to={`/product/${product._id}`}>
          <img
            src={product.images[0] || "https://via.placeholder.com/300"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        {product.isFeatured && (
          <span className="absolute top-2 left-2 badge bg-yellow-400 text-yellow-900">⭐ Featured</span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="badge bg-red-600 text-white text-sm">Out of Stock</span>
          </div>
        )}
        <button
          onClick={toggleWishlist}
          className="absolute top-2 right-2 p-2 bg-white dark:bg-gray-800 rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <FiHeart className="text-red-500" />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs text-blue-600 font-medium mb-1">{product.category}</p>
        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-sm line-clamp-2 hover:text-blue-600 transition mb-2">{product.name}</h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-3">
          <FiStar className="text-yellow-400 fill-yellow-400" size={13} />
          <span className="text-xs font-medium">{product.ratings.toFixed(1)}</span>
          <span className="text-xs text-gray-400">({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between">
          <p className="text-xl font-extrabold text-blue-600">${product.price.toFixed(2)}</p>
          <button
            onClick={() => addToCart(product._id)}
            disabled={product.stock === 0}
            className="btn-primary p-2 rounded-lg disabled:opacity-40"
            title="Add to cart"
          >
            <FiShoppingCart />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;