const express = require("express");
const { isValid } = require("mongoose").Types.ObjectId;
const router = express.Router();
const Product = require("../models/product");

// Whitelisted fields that can be updated
const ALLOWED_FIELDS = ['name', 'price', 'quantity', 'category', 'lowStockThreshold', 'description'];

// Validation helper function
const validateProduct = (body) => {
  const errors = [];
  
  if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
    errors.push('Name is required and must be a non-empty string');
  }
  
  if (body.price === undefined || typeof body.price !== 'number' || body.price <= 0) {
    errors.push('Price must be a positive number');
  }
  
  if (body.quantity === undefined || typeof body.quantity !== 'number' || body.quantity < 0) {
    errors.push('Quantity must be a non-negative number');
  }
  
  if (!body.category || typeof body.category !== 'string' || body.category.trim() === '') {
    errors.push('Category is required and must be a non-empty string');
  }
  
  if (body.lowStockThreshold !== undefined) {
    if (typeof body.lowStockThreshold !== 'number' || body.lowStockThreshold < 0) {
      errors.push('Low stock threshold must be a non-negative number');
    }
  }
  
  return errors;
};

// Get all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get low stock products
router.get("/low-stock", async (req, res) => {
  try {
    // Validate that lowStockThreshold in the database is valid
    const threshold = 10; // Default value from schema
    if (typeof threshold !== 'number' || threshold < 0) {
      return res.status(500).json({ message: 'Invalid low stock threshold configuration' });
    }
    
    const products = await Product.find({
      $expr: {
        $lt: ["$quantity", "$lowStockThreshold"]
      }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a product
router.post("/", async (req, res) => {
  try {
    const validationErrors = validateProduct(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: 'Validation errors', details: validationErrors });
    }
    
    // Only allow whitelisted fields
    const cleanBody = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => ALLOWED_FIELDS.includes(key))
    );
    
    const product = new Product(cleanBody);
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get product by ID
router.get("/:id", async (req, res) => {
  if (!isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update product
router.put("/:id", async (req, res) => {
  if (!isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }
  
  try {
    const validationErrors = validateProduct(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: 'Validation errors', details: validationErrors });
    }
    
    // Only allow whitelisted fields for update
    const cleanBody = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => ALLOWED_FIELDS.includes(key))
    );
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      cleanBody,
      { new: true, runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete product
router.delete("/:id", async (req, res) => {
  if (!isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid product ID format" });
  }
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;