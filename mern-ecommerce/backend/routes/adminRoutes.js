const express = require("express");
const router = express.Router();
const { getDashboardStats, getAllOrders, updateOrderStatus, getAllUsers, toggleUserStatus } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

router.use(protect, admin); // All admin routes protected

router.get("/dashboard", getDashboardStats);
router.get("/orders", getAllOrders);
router.put("/orders/:id/status", updateOrderStatus);
router.get("/users", getAllUsers);
router.put("/users/:id/toggle", toggleUserStatus);

module.exports = router;