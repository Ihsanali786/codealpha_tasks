const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");

// @desc  Place order
// @route POST /api/orders
const placeOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod, couponCode } = req.body;

    // Get cart
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    // Validate stock
    for (const item of cart.items) {
      const product = await Product.findById(item.product);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock for: " + (product?.name || "unknown product"),
        });
      }
    }

    // Calculate pricing
    const itemsPrice = cart.items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const shippingPrice = itemsPrice > 50 ? 0 : 9.99;
    const taxPrice = itemsPrice * 0.1;
    let discountAmount = 0;
    let couponData = {};

    // Apply coupon
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validUntil: { $gt: new Date() },
        usedCount: { $lt: "$maxUses" },
      });
      if (coupon && itemsPrice >= coupon.minOrderAmount) {
        discountAmount =
          coupon.discountType === "percentage"
            ? (itemsPrice * coupon.discountValue) / 100
            : coupon.discountValue;
        couponData = { code: coupon.code, discount: discountAmount };
        coupon.usedCount += 1;
        coupon.usedBy.push(req.user._id);
        await coupon.save();
      }
    }

    const totalPrice = itemsPrice + shippingPrice + taxPrice - discountAmount;

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items: cart.items.map((i) => ({
        product: i.product,
        name: i.name,
        image: i.image,
        price: i.price,
        quantity: i.quantity,
        variant: i.variant,
      })),
      shippingAddress,
      paymentMethod,
      coupon: couponData,
      itemsPrice: Math.round(itemsPrice * 100) / 100,
      shippingPrice: Math.round(shippingPrice * 100) / 100,
      taxPrice: Math.round(taxPrice * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      totalPrice: Math.round(totalPrice * 100) / 100,
    });

    // Decrement stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc  Get my orders
// @route GET /api/orders/my
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc  Get single order
// @route GET /api/orders/:id
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    // Only owner or admin can view
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc  Apply coupon
// @route POST /api/orders/coupon
const applyCoupon = async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      validUntil: { $gt: new Date() },
    });

    if (!coupon) return res.status(404).json({ success: false, message: "Invalid or expired coupon" });
    if (cartTotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: "Minimum order amount is $" + coupon.minOrderAmount,
      });
    }

    const discount =
      coupon.discountType === "percentage"
        ? (cartTotal * coupon.discountValue) / 100
        : coupon.discountValue;

    res.json({ success: true, coupon: { code: coupon.code, discount, type: coupon.discountType, value: coupon.discountValue } });
  } catch (error) {
    next(error);
  }
};

module.exports = { placeOrder, getMyOrders, getOrder, applyCoupon };