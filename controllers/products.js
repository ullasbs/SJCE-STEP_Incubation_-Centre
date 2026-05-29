const Product = require('../model/Product');
const Customer = require('../model/Customer');

// Product Controllers

const getProductsByCustomer = async (req, res) => {
  try {
    const products = await Product.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const { customerId, productName, description, category, specifications, quantity, status } = req.body;
    
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    const product = new Product({
      customerId,
      customerName: customer.customerName,
      productName,
      description: description || '',
      category: category || '',
      specifications: specifications || '',
      quantity: quantity || 0,
      status: status || 'active'
    });
    
    await product.save();
    
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      productId: product._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { productName, description, category, specifications, quantity, status } = req.body;
    
    const product = await Product.findById(req.params.productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    if (productName) product.productName = productName;
    if (description !== undefined) product.description = description;
    if (category !== undefined) product.category = category;
    if (specifications !== undefined) product.specifications = specifications;
    if (quantity !== undefined) product.quantity = quantity;
    if (status) product.status = status;
    
    await product.save();
    
    res.json({ success: true, message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.productId);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProductsByCustomer,
  createProduct,
  updateProduct,
  deleteProduct
};
