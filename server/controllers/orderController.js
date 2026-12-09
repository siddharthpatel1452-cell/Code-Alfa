
const Order = require("../models/Order");

const createOrder = async (req, res) => {
  try {
    const { user, products, totalAmount } = req.body;

    if (!user || !products || products.length === 0 || !totalAmount) {
      return res.status(400).json({
        message: "Please provide all order details",
      });
    }

    const order = await Order.create({
      user,
      products,
      totalAmount,
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to place order",
      error: error.message,
    });
  }
};

module.exports = { createOrder };
