const Product = require("../models/Product");
const APIFeatures = require("../utils/apiFeatures");

// @desc  Get all products
// @route GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const features = new APIFeatures(
      Product.find({ isPublished: true }),
      req.query
    ).search().filter().sort().paginate(12);

    const products = await features.query;
    const total = await Product.countDocuments({ isPublished: true });

    res.json({
      success: true,
      products,
      page: features.page,
      pages: Math.ceil(total / features.limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc  Get single product
// @route GET /api/products/:id
const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      $or: [{ _id: req.params.id }, { slug: req.params.id }],
      isPublished: true,
    }).populate({ path: "reviews", populate: { path: "user", select: "name avatar" } });

    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc  Get featured products
// @route GET /api/products/featured
const getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isFeatured: true, isPublished: true }).limit(8);
    res.json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc  Get related products by category
// @route GET /api/products/:id/related
const getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Not found" });

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isPublished: true,
    }).limit(4);

    res.json({ success: true, products: related });
  } catch (error) {
    next(error);
  }
};

// @desc  Create product (admin)
// @route POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc  Update product (admin)
// @route PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc  Delete product (admin)
// @route DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, message: "Product deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, getProduct, getFeaturedProducts, getRelatedProducts, createProduct, updateProduct, deleteProduct };