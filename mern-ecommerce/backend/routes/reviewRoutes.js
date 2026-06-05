const express = require("express");
const router = express.Router();
const Review = require("../models/Review");
const { protect } = require("../middleware/authMiddleware");

// Get reviews for a product
router.get("/product/:productId", async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate("user", "name avatar")
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) { next(error); }
});

// Add review
router.post("/", protect, async (req, res, next) => {
  try {
    const { product, rating, title, comment } = req.body;
    const existing = await Review.findOne({ user: req.user._id, product });
    if (existing) return res.status(400).json({ success: false, message: "Already reviewed this product" });

    const review = await Review.create({ user: req.user._id, product, rating, title, comment });
    await review.populate("user", "name avatar");
    res.status(201).json({ success: true, review });
  } catch (error) { next(error); }
});

// Delete review
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: "Review not found" });
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    await review.deleteOne();
    res.json({ success: true, message: "Review deleted" });
  } catch (error) { next(error); }
});

module.exports = router;