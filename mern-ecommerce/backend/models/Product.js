const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema({
  name: String, // e.g. "Color", "Size"
  options: [String], // e.g. ["Red", "Blue"] or ["S", "M", "L"]
});

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [120, "Product name cannot exceed 120 characters"],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    shortDescription: { type: String, maxlength: [300, "Short description too long"] },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    originalPrice: { type: Number, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    category: {
      type: String,
      required: true,
      enum: ["Electronics", "Clothing", "Books", "Home & Kitchen", "Sports", "Beauty", "Toys", "Gaming", "Accessories", "Other"],
    },
    subcategory: { type: String, default: "" },
    brand: { type: String, default: "Generic" },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: "" },
        alt: { type: String, default: "" },
      },
    ],
    variants: [variantSchema],
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, unique: true, sparse: true },
    tags: [String],
    ratings: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    weight: { type: Number, default: 0 }, // grams
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
    },
    meta: {
      title: String,
      description: String,
      keywords: [String],
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtuals
productSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "product",
});

productSchema.virtual("discountedPrice").get(function () {
  if (this.discount > 0) {
    return (this.price * (1 - this.discount / 100)).toFixed(2);
  }
  return this.price;
});

// Auto-generate slug from name
productSchema.pre("save", function (next) {
  if (this.isModified("name")) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  next();
});

// Indexes for performance
productSchema.index({ name: "text", description: "text", tags: "text" });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ isFeatured: 1, isPublished: 1 });

module.exports = mongoose.model("Product", productSchema);