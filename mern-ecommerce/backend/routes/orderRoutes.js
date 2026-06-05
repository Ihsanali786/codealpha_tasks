const express = require("express");
const router = express.Router();
const { placeOrder, getMyOrders, getOrder, applyCoupon } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

router.post("/coupon", protect, applyCoupon);
router.get("/my", protect, getMyOrders);
router.post("/", protect, placeOrder);
router.get("/:id", protect, getOrder);

module.exports = router;