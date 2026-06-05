const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const products = [
  { name: "Sony WH-1000XM5 Headphones", description: "Industry-leading noise cancellation with 30-hour battery, crystal clear audio and multipoint connection.", shortDescription: "Premium ANC wireless headphones", price: 399, discount: 10, category: "Electronics", brand: "Sony", stock: 45, isFeatured: true, ratings: 4.8, numReviews: 342, images: [{ url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", alt: "Sony Headphones" }], tags: ["audio", "wireless", "anc"] },
  { name: "Apple MacBook Pro 14\" M3", description: "Supercharged by M3 Pro or M3 Max. The most advanced Mac laptop for pro users. Liquid Retina XDR display.", shortDescription: "Pro laptop with M3 chip", price: 1999, discount: 5, category: "Electronics", brand: "Apple", stock: 20, isFeatured: true, ratings: 4.9, numReviews: 189, images: [{ url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600", alt: "MacBook Pro" }], tags: ["laptop", "apple", "m3"] },
  { name: "Samsung Galaxy S24 Ultra", description: "2024 flagship with 200MP camera, built-in S Pen, Snapdragon 8 Gen 3 and 5000mAh battery.", shortDescription: "Ultimate Android flagship", price: 1299, discount: 8, category: "Electronics", brand: "Samsung", stock: 30, isFeatured: true, ratings: 4.7, numReviews: 256, images: [{ url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600", alt: "Samsung S24" }], tags: ["smartphone", "android", "camera"] },
  { name: "Nike Air Jordan 1 Retro High OG", description: "The Air Jordan 1 Retro High OG comes back in its original colorway. Premium leather upper and Air-sole unit.", shortDescription: "Iconic basketball sneaker", price: 180, discount: 0, category: "Sports", brand: "Nike", stock: 60, isFeatured: true, ratings: 4.6, numReviews: 521, images: [{ url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600", alt: "Air Jordan" }], tags: ["shoes", "jordan", "basketball"] },
  { name: "Dyson V15 Detect Absolute", description: "Laser detects invisible dust. Intelligently optimizes suction and runtime. Up to 60 minutes run time.", shortDescription: "Smart cordless vacuum", price: 749, discount: 15, category: "Home & Kitchen", brand: "Dyson", stock: 18, isFeatured: false, ratings: 4.7, numReviews: 143, images: [{ url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600", alt: "Dyson V15" }], tags: ["vacuum", "cordless", "smart"] },
  { name: "Logitech MX Master 3S", description: "Ultra-fast MagSpeed scrolling, 8K DPI sensor, quiet clicks, ergonomic design. Works on glass surfaces.", shortDescription: "Advanced wireless mouse", price: 99, discount: 0, category: "Electronics", brand: "Logitech", stock: 75, isFeatured: false, ratings: 4.8, numReviews: 678, images: [{ url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600", alt: "MX Master 3S" }], tags: ["mouse", "wireless", "productivity"] },
  { name: "Levi's 501 Original Jeans", description: "The original jean. Straight fit, button fly. Made with cotton denim. Available in multiple washes.", shortDescription: "Classic straight-fit jeans", price: 89, discount: 20, category: "Clothing", brand: "Levi's", stock: 100, isFeatured: false, ratings: 4.4, numReviews: 892, images: [{ url: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600", alt: "Levi's 501" }], variants: [{ name: "Size", options: ["28", "30", "32", "34", "36"] }, { name: "Color", options: ["Dark Blue", "Light Blue", "Black"] }], tags: ["jeans", "denim", "casual"] },
  { name: "Instant Pot Pro 10-in-1", description: "10-in-1 electric pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker and warmer.", shortDescription: "Multi-use pressure cooker", price: 129, discount: 25, category: "Home & Kitchen", brand: "Instant Pot", stock: 40, isFeatured: false, ratings: 4.6, numReviews: 1204, images: [{ url: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600", alt: "Instant Pot" }], tags: ["kitchen", "cooking", "pressure cooker"] },
  { name: "LEGO Technic Ferrari Daytona SP3", description: "3,778 pieces. Features V8 engine with moving pistons, opening butterfly doors and detailed cockpit.", shortDescription: "Premium LEGO supercar", price: 399, discount: 0, category: "Toys", brand: "LEGO", stock: 12, isFeatured: true, ratings: 4.9, numReviews: 234, images: [{ url: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600", alt: "LEGO Ferrari" }], tags: ["lego", "technic", "car"] },
  { name: "Canon EOS R6 Mark II", description: "Full-frame mirrorless camera with 40fps burst, 6K RAW video, IBIS and eye-tracking autofocus.", shortDescription: "Professional mirrorless camera", price: 2499, discount: 5, category: "Electronics", brand: "Canon", stock: 8, isFeatured: true, ratings: 4.8, numReviews: 167, images: [{ url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600", alt: "Canon R6" }], tags: ["camera", "mirrorless", "photography"] },
  { name: "Atomic Habits by James Clear", description: "Tiny changes, remarkable results. A proven framework for improving every day. #1 New York Times bestseller.", shortDescription: "Best-selling self-improvement book", price: 18, discount: 0, category: "Books", brand: "Avery", stock: 200, isFeatured: false, ratings: 4.9, numReviews: 3421, images: [{ url: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600", alt: "Atomic Habits" }], tags: ["book", "habits", "self-improvement"] },
  { name: "PlayStation 5 DualSense Controller", description: "Experience haptic feedback and adaptive triggers. Built-in microphone, Create button and USB-C charging.", shortDescription: "Next-gen gaming controller", price: 69, discount: 0, category: "Gaming", brand: "Sony", stock: 55, isFeatured: false, ratings: 4.7, numReviews: 765, images: [{ url: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600", alt: "DualSense" }], tags: ["gaming", "playstation", "controller"] },
];

const coupons = [
  { code: "NEXUS10", description: "10% off everything", discountType: "percentage", discountValue: 10, minOrderAmount: 50, maxUses: 1000, validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
  { code: "WELCOME20", description: "20% off for new users", discountType: "percentage", discountValue: 20, minOrderAmount: 30, maxUses: 500, validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
  { code: "SAVE15", description: "$15 off orders over $100", discountType: "fixed", discountValue: 15, minOrderAmount: 100, maxUses: 200, validUntil: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/nexus-shop");
    console.log("Connected to MongoDB");

    await Product.deleteMany();
    await Coupon.deleteMany();

    await Product.insertMany(products.map((p) => ({ ...p, slug: slugify(p.slug || p.name) })));
    await Coupon.insertMany(coupons);

    console.log("Seeded " + products.length + " products and " + coupons.length + " coupons");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
};

seed();
