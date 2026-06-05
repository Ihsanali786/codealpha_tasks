import { FiStar } from "react-icons/fi";

const StarRating = ({ rating, size = "md" }) => {
  const starSize = size === "sm" ? 12 : 16;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          size={starSize}
          className={star <= Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}
        />
      ))}
    </div>
  );
};

export default StarRating;