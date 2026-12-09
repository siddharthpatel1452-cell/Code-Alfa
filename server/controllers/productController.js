
const Product = require("../models/Product");

// Get all products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find();

    res.status(200).json({
      success: true,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message
    });
  }
};

// Add a new product
const addProduct = async (req, res) => {
  try {
    const { name, price, category, image, description, stock } = req.body;

    const product = await Product.create({
      name,
      price,
      category,
      image,
      description,
      stock
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add product",
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  addProduct
};
