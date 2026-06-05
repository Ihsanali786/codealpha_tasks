import { useState, useEffect } from "react";
import { FiHeart } from "react-icons/fi";
import api from "../utils/api";
import ProductCard from "../components/ProductCard";
import Spinner from "../components/Spinner";

const WishlistPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await api.get("/users/wishlist");
        setWishlist(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, []);

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
        <FiHeart className="text-red-500" /> My Wishlist
      </h1>
      {wishlist.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <FiHeart className="mx-auto text-gray-300 mb-4" size={60} />
          <p className="text-xl">Your wishlist is empty!</p>
          <p className="mt-2 text-sm">Heart products to save them for later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;