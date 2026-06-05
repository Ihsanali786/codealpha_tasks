import { FiStar } from "react-icons/fi";
import { FaStar, FaStarHalfAlt } from "react-icons/fa";

const StarRating = ({ rating = 0, numReviews, size = "sm", interactive = false, onRate }) => {
  const stars = Array.from({ length: 5 }, (_, i) => {
    if (rating >= i + 1) return "full";
    if (rating >= i + 0.5) return "half";
    return "empty";
  });

  const sz = size === "sm" ? 12 : size === "md" ? 16 : 20;

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {stars.map((type, i) => (
          <button
            key={i}
            onClick={() => interactive && onRate?.(i + 1)}
            className={interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}
          >
            {type === "full" ? (
              <FaStar size={sz} style={{ color: "#f59e0b" }} />
            ) : type === "half" ? (
              <FaStarHalfAlt size={sz} style={{ color: "#f59e0b" }} />
            ) : (
              <FiStar size={sz} style={{ color: "var(--color-text-dim)" }} />
            )}
          </button>
        ))}
      </div>
      {numReviews !== undefined && (
        <span style={{ color: "var(--color-text-muted)", fontSize: "0.75rem" }}>
          ({numReviews})
        </span>
      )}
    </div>
  );
};

export default StarRating;