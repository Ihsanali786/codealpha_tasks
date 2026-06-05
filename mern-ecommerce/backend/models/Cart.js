const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  name: String,
  image: String,
  price: Number,
  quantity: { type: Number, default: 1, min: 1 },
  variant: { type: Object, default: {} },
});

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema],
    couponApplied: { code: String, discount: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", cartSchema);