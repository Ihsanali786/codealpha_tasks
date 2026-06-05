const Spinner = ({ size = "md" }) => {
  const sizes = { sm: "h-5 w-5 border-2", md: "h-10 w-10 border-4", lg: "h-16 w-16 border-4" };
  return (
    <div className={`${sizes[size]} animate-spin rounded-full border-blue-600 border-t-transparent`} />
  );
};

export default Spinner;