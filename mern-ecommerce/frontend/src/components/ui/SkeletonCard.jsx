const SkeletonCard = () => (
  <div className="product-card p-4">
    <div className="skeleton w-full aspect-square mb-4" />
    <div className="skeleton h-3 w-16 mb-3" />
    <div className="skeleton h-4 w-full mb-2" />
    <div className="skeleton h-4 w-3/4 mb-4" />
    <div className="flex justify-between items-center">
      <div className="skeleton h-6 w-20" />
      <div className="skeleton h-8 w-8 rounded-lg" />
    </div>
  </div>
);

export default SkeletonCard;