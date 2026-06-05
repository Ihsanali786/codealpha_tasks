import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true, // Send cookies with every request
  headers: { "Content-Type": "application/json" },
});

// Attach token from localStorage if present (fallback to cookie)
api.interceptors.request.use((config) => {
  try {
    const user = JSON.parse(localStorage.getItem("nexus_user") || "null");
    if (user?.token) config.headers.Authorization = "Bearer " + user.token;
  } catch {}
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthRoute = ["/login", "/register"].includes(window.location.pathname);
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem("nexus_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ── Auth
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
  toggleWishlist: (productId) => api.put("/auth/wishlist/" + productId),
};

// ── Products
export const productAPI = {
  getAll: (params) => api.get("/products", { params }),
  getFeatured: () => api.get("/products/featured"),
  getOne: (id) => api.get("/products/" + id),
  getRelated: (id) => api.get("/products/" + id + "/related"),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put("/products/" + id, data),
  delete: (id) => api.delete("/products/" + id),
};

// ── Cart
export const cartAPI = {
  get: () => api.get("/cart"),
  add: (data) => api.post("/cart", data),
  update: (itemId, data) => api.put("/cart/" + itemId, data),
  remove: (itemId) => api.delete("/cart/" + itemId),
  clear: () => api.delete("/cart/clear"),
};

// ── Orders
export const orderAPI = {
  place: (data) => api.post("/orders", data),
  getMy: () => api.get("/orders/my"),
  getOne: (id) => api.get("/orders/" + id),
  applyCoupon: (data) => api.post("/orders/coupon", data),
};

// ── Reviews
export const reviewAPI = {
  getByProduct: (productId) => api.get("/reviews/product/" + productId),
  add: (data) => api.post("/reviews", data),
  delete: (id) => api.delete("/reviews/" + id),
};

// ── Admin
export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getOrders: (params) => api.get("/admin/orders", { params }),
  updateOrderStatus: (id, data) => api.put("/admin/orders/" + id + "/status", data),
  getUsers: () => api.get("/admin/users"),
  toggleUser: (id) => api.put("/admin/users/" + id + "/toggle"),
};

export default api;