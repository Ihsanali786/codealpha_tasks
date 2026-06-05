class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  search() {
    const keyword = this.queryString.search
      ? { $text: { $search: this.queryString.search } }
      : {};
    this.query = this.query.find(keyword);
    return this;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excludedFields = ["search", "sort", "page", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);

    // Price range
    if (queryObj.minPrice || queryObj.maxPrice) {
      queryObj.price = {};
      if (queryObj.minPrice) queryObj.price.$gte = Number(queryObj.minPrice);
      if (queryObj.maxPrice) queryObj.price.$lte = Number(queryObj.maxPrice);
      delete queryObj.minPrice;
      delete queryObj.maxPrice;
    }

    // Rating
    if (queryObj.minRating) {
      queryObj.ratings = { $gte: Number(queryObj.minRating) };
      delete queryObj.minRating;
    }

    // In stock only
    if (queryObj.inStock === "true") {
      queryObj.stock = { $gt: 0 };
      delete queryObj.inStock;
    }

    this.query = this.query.find(queryObj);
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }

  paginate(defaultLimit = 12) {
    const page = Math.max(1, Number(this.queryString.page) || 1);
    const limit = Math.min(50, Number(this.queryString.limit) || defaultLimit);
    const skip = (page - 1) * limit;
    this.query = this.query.skip(skip).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }
}

module.exports = APIFeatures;