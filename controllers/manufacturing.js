const Customer = require('../model/Customer');
const Product = require('../model/Product');
const CustomerRequirement = require('../model/CustomerRequirement');
const PricingEstimation = require('../model/PricingEstimation');
const FileUpload = require('../model/FileUpload');

// Customer Controllers

const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    
    const formattedCustomers = customers.map(c => ({
      id: c._id,
      customerName: c.customerName,
      email: c.email,
      phone: c.phone,
      company: c.company,
      address: c.address,
      createdAt: c.createdAt
    }));
    
    res.json({ success: true, customers: formattedCustomers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.customerId);
    
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    res.json({ success: true, customer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCustomer = async (req, res) => {
  try {
    const { customerName, email, phone, company, address } = req.body;
    
    const customer = new Customer({
      customerName,
      email,
      phone,
      company: company || '',
      address: address || ''
    });
    
    await customer.save();
    
    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      customerId: customer._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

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

// Customer Requirement Controllers

const getRequirementsByCustomer = async (req, res) => {
  try {
    const requirements = await CustomerRequirement.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, requirements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createRequirement = async (req, res) => {
  try {
    const { customerId, requirementTitle, description, deadline, notes } = req.body;
    
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    const requirement = new CustomerRequirement({
      customerId,
      customerName: customer.customerName,
      requirementTitle,
      description,
      deadline: deadline || null,
      notes: notes || ''
    });
    
    await requirement.save();
    
    res.status(201).json({
      success: true,
      message: 'Requirement created successfully',
      requirementId: requirement._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateRequirement = async (req, res) => {
  try {
    const { requirementTitle, description, deadline, notes } = req.body;
    
    const requirement = await CustomerRequirement.findById(req.params.requirementId);
    if (!requirement) {
      return res.status(404).json({ success: false, message: 'Requirement not found' });
    }
    
    if (requirementTitle) requirement.requirementTitle = requirementTitle;
    if (description !== undefined) requirement.description = description;
    if (deadline !== undefined) requirement.deadline = deadline;
    if (notes !== undefined) requirement.notes = notes;
    
    await requirement.save();
    
    res.json({ success: true, message: 'Requirement updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteRequirement = async (req, res) => {
  try {
    const requirement = await CustomerRequirement.findByIdAndDelete(req.params.requirementId);
    
    if (!requirement) {
      return res.status(404).json({ success: false, message: 'Requirement not found' });
    }
    
    res.json({ success: true, message: 'Requirement deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Pricing Estimation Controllers

const getPricingByCustomer = async (req, res) => {
  try {
    const estimations = await PricingEstimation.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, estimations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createPricing = async (req, res) => {
  try {
    const { 
      customerId, productId, productName, itemDescription, 
      quantity, unitPrice, additionalCosts, validUntil, notes 
    } = req.body;
    
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    const estimation = new PricingEstimation({
      customerId,
      customerName: customer.customerName,
      productId: productId || null,
      productName,
      itemDescription: itemDescription || '',
      quantity,
      unitPrice,
      totalPrice: quantity * unitPrice,
      additionalCosts: additionalCosts || 0,
      finalEstimate: (quantity * unitPrice) + (additionalCosts || 0),
      validUntil: validUntil || null,
      notes: notes || ''
    });
    
    await estimation.save();
    
    res.status(201).json({
      success: true,
      message: 'Pricing estimation created successfully',
      estimationId: estimation._id,
      finalEstimate: estimation.finalEstimate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updatePricing = async (req, res) => {
  try {
    const { 
      productName, itemDescription, quantity, unitPrice, 
      additionalCosts, validUntil, notes 
    } = req.body;
    
    const estimation = await PricingEstimation.findById(req.params.estimationId);
    if (!estimation) {
      return res.status(404).json({ success: false, message: 'Estimation not found' });
    }
    
    if (productName) estimation.productName = productName;
    if (itemDescription !== undefined) estimation.itemDescription = itemDescription;
    if (quantity !== undefined) estimation.quantity = quantity;
    if (unitPrice !== undefined) estimation.unitPrice = unitPrice;
    if (additionalCosts !== undefined) estimation.additionalCosts = additionalCosts;
    if (validUntil !== undefined) estimation.validUntil = validUntil;
    if (notes !== undefined) estimation.notes = notes;
    
    await estimation.save();
    
    res.json({ 
      success: true, 
      message: 'Pricing estimation updated successfully',
      finalEstimate: estimation.finalEstimate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deletePricing = async (req, res) => {
  try {
    const estimation = await PricingEstimation.findByIdAndDelete(req.params.estimationId);
    
    if (!estimation) {
      return res.status(404).json({ success: false, message: 'Estimation not found' });
    }
    
    res.json({ success: true, message: 'Pricing estimation deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// File Upload Controllers

const getFilesByCustomer = async (req, res) => {
  try {
    const files = await FileUpload.find({ customerId: req.params.customerId })
      .sort({ uploadedAt: -1 });
    
    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const { customerId, category, description } = req.body;
    
    if (!customerId) {
      return res.status(400).json({ success: false, message: 'customerId is required' });
    }
    
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    // Save file to disk
    const fs = require('fs');
    const path = require('path');
    const uploadDir = './uploads';
    const customerDir = path.join(uploadDir, String(customerId));
    
    // Create customer-specific directory
    if (!fs.existsSync(customerDir)) {
      fs.mkdirSync(customerDir, { recursive: true });
    }
    
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(req.file.originalname);
    const fileName = uniqueSuffix + ext;
    const filePath = path.join(customerDir, fileName);
    
    // Write file to disk
    fs.writeFileSync(filePath, req.file.buffer);
    
    const fileUpload = new FileUpload({
      customerId,
      customerName: customer.customerName,
      fileName: fileName,
      originalName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: filePath,
      category: category || 'other',
      description: description || ''
    });
    
    await fileUpload.save();
    
    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        id: fileUpload._id,
        fileName: fileUpload.fileName,
        originalName: fileUpload.originalName,
        filePath: fileUpload.filePath
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const downloadFile = async (req, res) => {
  try {
    const fileUpload = await FileUpload.findById(req.params.fileId);
    
    if (!fileUpload) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    
    const path = require('path');
    const fs = require('fs');
    const filePath = path.resolve(fileUpload.filePath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on disk' });
    }
    
    res.download(filePath, fileUpload.originalName);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteFile = async (req, res) => {
  try {
    const fileUpload = await FileUpload.findById(req.params.fileId);
    
    if (!fileUpload) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    
    const path = require('path');
    const fs = require('fs');
    const filePath = path.resolve(fileUpload.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    await FileUpload.findByIdAndDelete(req.params.fileId);
    
    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// All Data Controller

const getAllDataByCustomer = async (req, res) => {
  try {
    const customerId = req.params.customerId;
    
    const [customer, products, requirements, estimations, files] = await Promise.all([
      Customer.findById(customerId),
      Product.find({ customerId }).sort({ createdAt: -1 }),
      CustomerRequirement.find({ customerId }).sort({ createdAt: -1 }),
      PricingEstimation.find({ customerId }).sort({ createdAt: -1 }),
      FileUpload.find({ customerId }).sort({ uploadedAt: -1 })
    ]);
    
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    res.json({
      success: true,
      customer,
      products,
      requirements,
      estimations,
      files,
      summary: {
        totalProducts: products.length,
        totalRequirements: requirements.length,
        totalEstimations: estimations.length,
        totalFiles: files.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  // Customer
  getAllCustomers,
  getCustomerById,
  createCustomer,
  
  // Product
  getProductsByCustomer,
  createProduct,
  updateProduct,
  deleteProduct,
  
  // Requirement
  getRequirementsByCustomer,
  createRequirement,
  updateRequirement,
  deleteRequirement,
  
  // Pricing
  getPricingByCustomer,
  createPricing,
  updatePricing,
  deletePricing,
  
  // File
  getFilesByCustomer,
  uploadFile,
  downloadFile,
  deleteFile,
  
  // All Data
  getAllDataByCustomer
};
