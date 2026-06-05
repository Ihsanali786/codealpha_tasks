export const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);

export const formatDate = (date) =>
  new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(date));

export const truncate = (str, n = 60) =>
  str?.length > n ? str.slice(0, n) + "..." : str;

export const calcDiscountedPrice = (price, discount) =>
  discount > 0 ? price * (1 - discount / 100) : price;

export const getStatusColor = (status) => {
  const map = {
    pending: "status-pending",
    confirmed: "status-confirmed",
    processing: "status-confirmed",
    shipped: "status-shipped",
    delivered: "status-delivered",
    cancelled: "status-cancelled",
    refunded: "status-cancelled",
  };
  return map[status] || "status-pending";
};