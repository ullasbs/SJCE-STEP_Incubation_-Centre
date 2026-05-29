# Manufacturing Management System - Implementation Plan

## Overview

A simplified manufacturing management system for a single incubation center with admin-only access. Converted from PHP/MySQL to Node.js/Express/MongoDB.

**Target**: Undergraduate CS student project (simple, practical conversion)

---

## 1. System Flow

### User Journey

1. **Dashboard** → Click "Manufacturing" button
2. **Manufacturing Page** → Shows:
   - **Customer Dropdown**: Select customer (or add new customer)
   - **6 Action Buttons** (only enabled after customer selection):
     1. Product Summary
     2. Pricing Estimation
     3. Customer Requirements
     4. View All Data
     5. File Storage
     6. Product Details

### Admin-Only Access
- Only users with `role: "admin"` can access manufacturing module
- All API endpoints protected with JWT authentication + admin check

---

## 2. Database Design (MongoDB)

### Collections

#### `customers`
```javascript
{
  _id: ObjectId,
  customerName: String,
  email: String,
  phone: String,
  company: String,
  address: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### `manufacturers`
```javascript
{
  _id: ObjectId,
  customerId: ObjectId,         // reference to customers
  customerName: String,         // denormalized for quick access
  manufacturerName: String,
  contactPerson: String,
  email: String,
  phone: String,
  address: String,
  specialization: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### `products`
```javascript
{
  _id: ObjectId,
  customerId: ObjectId,         // reference to customers
  customerName: String,         // denormalized
  productName: String,
  description: String,
  category: String,
  specifications: String,
  quantity: Number,
  status: String,               // "draft", "active", "discontinued"
  createdAt: Date,
  updatedAt: Date
}
```

#### `customerRequirements`
```javascript
{
  _id: ObjectId,
  customerId: ObjectId,
  customerName: String,
  requirementTitle: String,
  description: String,
  priority: String,             // "high", "medium", "low"
  deadline: Date,
  status: String,               // "pending", "in-progress", "completed"
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### `pricingEstimations`
```javascript
{
  _id: ObjectId,
  customerId: ObjectId,
  customerName: String,
  productId: ObjectId,          // reference to products (optional)
  productName: String,
  itemDescription: String,
  quantity: Number,
  unitPrice: Number,
  totalPrice: Number,
  additionalCosts: Number,
  finalEstimate: Number,
  validUntil: Date,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### `fileUploads`
```javascript
{
  _id: ObjectId,
  customerId: ObjectId,
  customerName: String,
  fileName: String,
  originalName: String,
  fileType: String,
  fileSize: Number,
  filePath: String,
  category: String,             // "requirement", "estimation", "product", "other"
  description: String,
  uploadedAt: Date
}
```

---

## 3. API Endpoints

### Authentication (Reuse from HR Module)

Use the same JWT authentication from HR module.

---

### Customer Management

#### GET `/api/manufacturing/customers`
**Role**: Admin only  
**Response**:
```json
{
  "success": true,
  "customers": [
    {
      "id": "customer-id",
      "customerName": "ABC Corp",
      "email": "contact@abc.com",
      "phone": "1234567890",
      "company": "ABC Corporation"
    }
  ]
}
```

#### POST `/api/manufacturing/customers`
**Request**:
```json
{
  "customerName": "ABC Corp",
  "email": "contact@abc.com",
  "phone": "1234567890",
  "company": "ABC Corporation",
  "address": "123 Main St"
}
```
**Response**:
```json
{
  "success": true,
  "message": "Customer created successfully",
  "customerId": "new-customer-id"
}
```

#### GET `/api/manufacturing/customers/:customerId`
**Response**: Single customer details

<!-- #### PUT `/api/manufacturing/customers/:customerId`
**Request**: Update customer details

#### DELETE `/api/manufacturing/customers/:customerId`
**Response**: Delete customer -->

---

### Product Summary

#### GET `/api/manufacturing/products/:customerId`
**Response**:
```json
{
  "success": true,
  "products": [
    {
      "id": "product-id",
      "productName": "Widget A",
      "description": "High quality widget",
      "category": "Electronics",
      "quantity": 100,
      "status": "active",
      "createdAt": "2025-12-18"
    }
  ]
}
```

#### POST `/api/manufacturing/products`
**Request**:
```json
{
  "customerId": "customer-id",
  "productName": "Widget A",
  "description": "High quality widget",
  "category": "Electronics",
  "specifications": "Size: 10x10cm, Weight: 500g",
  "quantity": 100,
  "status": "active"
}
```

#### PUT `/api/manufacturing/products/:productId`
**Request**: Update product details

#### DELETE `/api/manufacturing/products/:productId`
**Response**: Delete product

---

### Pricing Estimation

#### GET `/api/manufacturing/pricing/:customerId`
**Response**:
```json
{
  "success": true,
  "estimations": [
    {
      "id": "estimation-id",
      "productName": "Widget A",
      "quantity": 100,
      "unitPrice": 50,
      "totalPrice": 5000,
      "additionalCosts": 500,
      "finalEstimate": 5500,
      "validUntil": "2026-01-18",
      "createdAt": "2025-12-18"
    }
  ]
}
```

#### POST `/api/manufacturing/pricing`
**Request**:
```json
{
  "customerId": "customer-id",
  "productId": "product-id",
  "productName": "Widget A",
  "itemDescription": "Bulk order",
  "quantity": 100,
  "unitPrice": 50,
  "additionalCosts": 500,
  "validUntil": "2026-01-18",
  "notes": "10% discount applied"
}
```
<!-- (totalPrice and finalEstimate calculated automatically)

#### PUT `/api/manufacturing/pricing/:estimationId`
**Request**: Update estimation

#### DELETE `/api/manufacturing/pricing/:estimationId`
**Response**: Delete estimation -->

---

### Customer Requirements

#### GET `/api/manufacturing/requirements/:customerId`
**Response**:
```json
{
  "success": true,
  "requirements": [
    {
      "id": "requirement-id",
      "requirementTitle": "Custom packaging",
      "description": "Need eco-friendly packaging",
      "priority": "high",
      "deadline": "2026-01-30",
      "status": "pending",
      "notes": "Customer prefers biodegradable materials",
      "createdAt": "2025-12-18"
    }
  ]
}
```

#### POST `/api/manufacturing/requirements`
**Request**:
```json
{
  "customerId": "customer-id",
  "requirementTitle": "Custom packaging",
  "description": "Need eco-friendly packaging",
  "priority": "high",
  "deadline": "2026-01-30",
  "status": "pending",
  "notes": "Customer prefers biodegradable materials"
}
```

<!-- #### PUT `/api/manufacturing/requirements/:requirementId`
**Request**: Update requirement

#### DELETE `/api/manufacturing/requirements/:requirementId`
**Response**: Delete requirement -->

---

### File Storage

#### GET `/api/manufacturing/files/:customerId`
**Response**:
```json
{
  "success": true,
  "files": [
    {
      "id": "file-id",
      "fileName": "unique-filename.pdf",
      "originalName": "specification.pdf",
      "fileType": "application/pdf",
      "fileSize": 1024000,
      "category": "requirement",
      "description": "Product specifications",
      "uploadedAt": "2025-12-18"
    }
  ]
}
```

#### POST `/api/manufacturing/files/upload`
**Request**: multipart/form-data
```
customerId: customer-id
category: requirement
description: Product specifications
file: [binary file]
```
**Response**:
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "id": "file-id",
    "fileName": "unique-filename.pdf",
    "filePath": "/uploads/customer-id/unique-filename.pdf"
  }
}
```

#### GET `/api/manufacturing/files/download/:fileId`
**Response**: File download
<!-- 
#### DELETE `/api/manufacturing/files/:fileId`
**Response**: Delete file (also removes from disk) -->

---

### View All Data (Combined View)

#### GET `/api/manufacturing/all-data/:customerId`
**Response**: Combined data for a customer
```json
{
  "success": true,
  "customer": { /* customer details */ },
  "products": [ /* array of products */ ],
  "requirements": [ /* array of requirements */ ],
  "estimations": [ /* array of price estimations */ ],
  "files": [ /* array of files */ ],
  "summary": {
    "totalProducts": 5,
    "totalRequirements": 3,
    "totalEstimations": 8,
    "totalFiles": 12
  }
}
```

---

## 4. Backend Code Structure

```
/manufacturing-backend
  /models
    Customer.js
    Product.js
    CustomerRequirement.js
    PricingEstimation.js
    FileUpload.js
  /routes
    customers.js
    products.js
    requirements.js
    pricing.js
    files.js
    allData.js
  /middleware
    auth.js          (reuse from HR module)
    adminOnly.js     (new middleware)
    upload.js        (multer configuration)
  /uploads           (file storage directory)
  /config
    db.js            (MongoDB connection)
  .env
  server.js
  package.json
```

---

## 5. Implementation Code

### package.json
```json
{
  "name": "manufacturing-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "multer": "^1.4.5-lts.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### .env
```
PORT=5001
MONGO_URI=mongodb://localhost:27017/manufacturing_system
JWT_SECRET=your-secret-key-here-min-32-characters
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

### models/Customer.js
```javascript
const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  company: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
customerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Customer', customerSchema);
```

### models/Product.js
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: ''
  },
  specifications: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'discontinued'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Product', productSchema);
```

### models/CustomerRequirement.js
```javascript
const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  requirementTitle: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  deadline: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

requirementSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('CustomerRequirement', requirementSchema);
```

### models/PricingEstimation.js
```javascript
const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  productName: {
    type: String,
    required: true
  },
  itemDescription: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true
  },
  unitPrice: {
    type: Number,
    required: true
  },
  totalPrice: {
    type: Number,
    required: true
  },
  additionalCosts: {
    type: Number,
    default: 0
  },
  finalEstimate: {
    type: Number,
    required: true
  },
  validUntil: {
    type: Date
  },
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate totals before saving
// pricingSchema.pre('save', function(next) {
//   this.totalPrice = this.quantity * this.unitPrice;
//   this.finalEstimate = this.totalPrice + (this.additionalCosts || 0);
//   this.updatedAt = Date.now();
//   next();
// });

// module.exports = mongoose.model('PricingEstimation', pricingSchema);
```

### models/FileUpload.js
```javascript
const mongoose = require('mongoose');

const fileUploadSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['requirement', 'estimation', 'product', 'other'],
    default: 'other'
  },
  description: {
    type: String,
    default: ''
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FileUpload', fileUploadSchema);
```

### middleware/adminOnly.js
```javascript
const adminOnly = (req, res, next) => {
  // Assumes req.user is already set by auth middleware
  if (req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required for manufacturing module' 
    });
  }
  next();
};

module.exports = adminOnly;
```

### middleware/upload.js
```javascript
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const customerId = req.body.customerId;
    const customerDir = path.join(uploadDir, customerId);
    
    // Create customer-specific directory
    if (!fs.existsSync(customerDir)) {
      fs.mkdirSync(customerDir, { recursive: true });
    }
    
    cb(null, customerDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Accept common file types
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/jpg'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Allowed: PDF, Word, Excel, Images'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10MB default
  },
  fileFilter: fileFilter
});

module.exports = upload;
```

### routes/customers.js
```javascript
const express = require('express');
const { auth } = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Customer = require('../models/Customer');

const router = express.Router();

// Get all customers
router.get('/', auth, adminOnly, async (req, res) => {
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
});

// Get single customer
router.get('/:customerId', auth, adminOnly, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.customerId);
    
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    res.json({ success: true, customer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create customer
router.post('/', auth, adminOnly, async (req, res) => {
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
});

// Update customer
// router.put('/:customerId', auth, adminOnly, async (req, res) => {
//   try {
//     const { customerName, email, phone, company, address } = req.body;
    
//     const customer = await Customer.findById(req.params.customerId);
//     if (!customer) {
//       return res.status(404).json({ success: false, message: 'Customer not found' });
//     }
    
//     customer.customerName = customerName || customer.customerName;
//     customer.email = email || customer.email;
//     customer.phone = phone || customer.phone;
//     customer.company = company !== undefined ? company : customer.company;
//     customer.address = address !== undefined ? address : customer.address;
    
//     await customer.save();
    
//     res.json({ success: true, message: 'Customer updated successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Delete customer
// router.delete('/:customerId', auth, adminOnly, async (req, res) => {
//   try {
//     const customer = await Customer.findByIdAndDelete(req.params.customerId);
    
//     if (!customer) {
//       return res.status(404).json({ success: false, message: 'Customer not found' });
//     }
    
//     res.json({ success: true, message: 'Customer deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

module.exports = router;
```

### routes/products.js
```javascript
const express = require('express');
const { auth } = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

const router = express.Router();

// Get all products for a customer
router.get('/:customerId', auth, adminOnly, async (req, res) => {
  try {
    const products = await Product.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create product
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { customerId, productName, description, category, specifications, quantity, status } = req.body;
    
    // Get customer name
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
});

// Update product
// router.put('/:productId', auth, adminOnly, async (req, res) => {
//   try {
//     const { productName, description, category, specifications, quantity, status } = req.body;
    
//     const product = await Product.findById(req.params.productId);
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }
    
//     if (productName) product.productName = productName;
//     if (description !== undefined) product.description = description;
//     if (category !== undefined) product.category = category;
//     if (specifications !== undefined) product.specifications = specifications;
//     if (quantity !== undefined) product.quantity = quantity;
//     if (status) product.status = status;
    
//     await product.save();
    
//     res.json({ success: true, message: 'Product updated successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Delete product
// router.delete('/:productId', auth, adminOnly, async (req, res) => {
//   try {
//     const product = await Product.findByIdAndDelete(req.params.productId);
    
//     if (!product) {
//       return res.status(404).json({ success: false, message: 'Product not found' });
//     }
    
//     res.json({ success: true, message: 'Product deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

module.exports = router;
```

### routes/requirements.js
```javascript
const express = require('express');
const { auth } = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const CustomerRequirement = require('../models/CustomerRequirement');
const Customer = require('../models/Customer');

const router = express.Router();

// Get all requirements for a customer
router.get('/:customerId', auth, adminOnly, async (req, res) => {
  try {
    const requirements = await CustomerRequirement.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, requirements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create requirement
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { customerId, requirementTitle, description, priority, deadline, status, notes } = req.body;
    
    // Get customer name
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    const requirement = new CustomerRequirement({
      customerId,
      customerName: customer.customerName,
      requirementTitle,
      description,
      priority: priority || 'medium',
      deadline: deadline || null,
      status: status || 'pending',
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
});

// Update requirement
// router.put('/:requirementId', auth, adminOnly, async (req, res) => {
//   try {
//     const { requirementTitle, description, priority, deadline, status, notes } = req.body;
    
//     const requirement = await CustomerRequirement.findById(req.params.requirementId);
//     if (!requirement) {
//       return res.status(404).json({ success: false, message: 'Requirement not found' });
//     }
    
//     if (requirementTitle) requirement.requirementTitle = requirementTitle;
//     if (description !== undefined) requirement.description = description;
//     if (priority) requirement.priority = priority;
//     if (deadline !== undefined) requirement.deadline = deadline;
//     if (status) requirement.status = status;
//     if (notes !== undefined) requirement.notes = notes;
    
//     await requirement.save();
    
//     res.json({ success: true, message: 'Requirement updated successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Delete requirement
// router.delete('/:requirementId', auth, adminOnly, async (req, res) => {
//   try {
//     const requirement = await CustomerRequirement.findByIdAndDelete(req.params.requirementId);
    
//     if (!requirement) {
//       return res.status(404).json({ success: false, message: 'Requirement not found' });
//     }
    
//     res.json({ success: true, message: 'Requirement deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

module.exports = router;
```

### routes/pricing.js
```javascript
const express = require('express');
const { auth } = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const PricingEstimation = require('../models/PricingEstimation');
const Customer = require('../models/Customer');

const router = express.Router();

// Get all pricing estimations for a customer
router.get('/:customerId', auth, adminOnly, async (req, res) => {
  try {
    const estimations = await PricingEstimation.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, estimations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create pricing estimation
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { 
      customerId, productId, productName, itemDescription, 
      quantity, unitPrice, additionalCosts, validUntil, notes 
    } = req.body;
    
    // Get customer name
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
      additionalCosts: additionalCosts || 0,
      validUntil: validUntil || null,
      notes: notes || ''
      // totalPrice and finalEstimate calculated in pre-save hook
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
});

// // Update pricing estimation
// router.put('/:estimationId', auth, adminOnly, async (req, res) => {
//   try {
//     const { 
//       productName, itemDescription, quantity, unitPrice, 
//       additionalCosts, validUntil, notes 
//     } = req.body;
    
//     const estimation = await PricingEstimation.findById(req.params.estimationId);
//     if (!estimation) {
//       return res.status(404).json({ success: false, message: 'Estimation not found' });
//     }
    
//     if (productName) estimation.productName = productName;
//     if (itemDescription !== undefined) estimation.itemDescription = itemDescription;
//     if (quantity !== undefined) estimation.quantity = quantity;
//     if (unitPrice !== undefined) estimation.unitPrice = unitPrice;
//     if (additionalCosts !== undefined) estimation.additionalCosts = additionalCosts;
//     if (validUntil !== undefined) estimation.validUntil = validUntil;
//     if (notes !== undefined) estimation.notes = notes;
    
//     await estimation.save(); // Pre-save hook will recalculate totals
    
//     res.json({ 
//       success: true, 
//       message: 'Pricing estimation updated successfully',
//       finalEstimate: estimation.finalEstimate
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Delete pricing estimation
// router.delete('/:estimationId', auth, adminOnly, async (req, res) => {
//   try {
//     const estimation = await PricingEstimation.findByIdAndDelete(req.params.estimationId);
    
//     if (!estimation) {
//       return res.status(404).json({ success: false, message: 'Estimation not found' });
//     }
    
//     res.json({ success: true, message: 'Pricing estimation deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

module.exports = router;
```

### routes/files.js
```javascript
const express = require('express');
const { auth } = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const upload = require('../middleware/upload');
const FileUpload = require('../models/FileUpload');
const Customer = require('../models/Customer');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Get all files for a customer
router.get('/:customerId', auth, adminOnly, async (req, res) => {
  try {
    const files = await FileUpload.find({ customerId: req.params.customerId })
      .sort({ uploadedAt: -1 });
    
    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Upload file
router.post('/upload', auth, adminOnly, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    
    const { customerId, category, description } = req.body;
    
    // Get customer name
    const customer = await Customer.findById(customerId);
    if (!customer) {
      // Delete uploaded file if customer not found
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    const fileUpload = new FileUpload({
      customerId,
      customerName: customer.customerName,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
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
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: error.message });
  }
});

// Download file
router.get('/download/:fileId', auth, adminOnly, async (req, res) => {
  try {
    const fileUpload = await FileUpload.findById(req.params.fileId);
    
    if (!fileUpload) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    
    const filePath = path.resolve(fileUpload.filePath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File not found on disk' });
    }
    
    res.download(filePath, fileUpload.originalName);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete file
router.delete('/:fileId', auth, adminOnly, async (req, res) => {
  try {
    const fileUpload = await FileUpload.findById(req.params.fileId);
    
    if (!fileUpload) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    
    // Delete file from disk
    const filePath = path.resolve(fileUpload.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    // Delete from database
    await FileUpload.findByIdAndDelete(req.params.fileId);
    
    res.json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
```

### routes/allData.js
```javascript
const express = require('express');
const { auth } = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const CustomerRequirement = require('../models/CustomerRequirement');
const PricingEstimation = require('../models/PricingEstimation');
const FileUpload = require('../models/FileUpload');

const router = express.Router();

// Get all data for a customer (combined view)
router.get('/:customerId', auth, adminOnly, async (req, res) => {
  try {
    const customerId = req.params.customerId;
    
    // Fetch all data in parallel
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
});

module.exports = router;
```

### server.js
```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth'); // Reuse from HR module
const customerRoutes = require('./routes/customers');
const productRoutes = require('./routes/products');
const requirementRoutes = require('./routes/requirements');
const pricingRoutes = require('./routes/pricing');
const fileRoutes = require('./routes/files');
const allDataRoutes = require('./routes/allData');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded files)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/manufacturing/customers', customerRoutes);
app.use('/api/manufacturing/products', productRoutes);
app.use('/api/manufacturing/requirements', requirementRoutes);
app.use('/api/manufacturing/pricing', pricingRoutes);
app.use('/api/manufacturing/files', fileRoutes);
app.use('/api/manufacturing/all-data', allDataRoutes);

// // Health check
// app.get('/', (req, res) => {
//   res.json({ message: 'Manufacturing System API' });
// });

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: err.message || 'Internal server error' 
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Manufacturing server running on port ${PORT}`);
});
```

---

## 6. Frontend Integration Examples

### Load Customers Dropdown
```javascript
async function loadCustomers() {
  const token = localStorage.getItem('token');
  
  const response = await fetch('http://localhost:5001/api/manufacturing/customers', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const data = await response.json();
  
  if (data.success) {
    const select = document.getElementById('customerSelect');
    select.innerHTML = '<option value="">Select Customer</option>';
    
    data.customers.forEach(customer => {
      const option = document.createElement('option');
      option.value = customer.id;
      option.textContent = customer.customerName;
      select.appendChild(option);
    });
  }
}

// Enable buttons when customer selected
function onCustomerSelected() {
  const customerId = document.getElementById('customerSelect').value;
  const buttons = document.querySelectorAll('.action-button');
  
  buttons.forEach(button => {
    button.disabled = !customerId;
  });
  
  if (customerId) {
    window.currentCustomerId = customerId;
  }
}
```

### Add New Customer
```javascript
async function addCustomer() {
  const token = localStorage.getItem('token');
  const customerName = document.getElementById('customerName').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const company = document.getElementById('company').value;
  
  const response = await fetch('http://localhost:5001/api/manufacturing/customers', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ customerName, email, phone, company })
  });
  
  const data = await response.json();
  
  if (data.success) {
    alert('Customer added successfully!');
    loadCustomers(); // Refresh dropdown
  } else {
    alert(data.message);
  }
}
```

### Product Summary - View Products
```javascript
async function loadProducts() {
  const token = localStorage.getItem('token');
  const customerId = window.currentCustomerId;
  
  const response = await fetch(`http://localhost:5001/api/manufacturing/products/${customerId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const data = await response.json();
  
  if (data.success) {
    const container = document.getElementById('productsList');
    container.innerHTML = '';
    
    data.products.forEach(product => {
      const div = document.createElement('div');
      div.className = 'product-card';
      div.innerHTML = `
        <h3>${product.productName}</h3>
        <p><strong>Category:</strong> ${product.category}</p>
        <p><strong>Quantity:</strong> ${product.quantity}</p>
        <p><strong>Status:</strong> ${product.status}</p>
        <p>${product.description}</p>
        <button onclick="editProduct('${product._id}')">Edit</button>
        <button onclick="deleteProduct('${product._id}')">Delete</button>
      `;
      container.appendChild(div);
    });
  }
}
```

### Pricing Estimation - Create
```javascript
async function createPricing() {
  const token = localStorage.getItem('token');
  const customerId = window.currentCustomerId;
  
  const productName = document.getElementById('productName').value;
  const quantity = document.getElementById('quantity').value;
  const unitPrice = document.getElementById('unitPrice').value;
  const additionalCosts = document.getElementById('additionalCosts').value || 0;
  const validUntil = document.getElementById('validUntil').value;
  
  const response = await fetch('http://localhost:5001/api/manufacturing/pricing', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      customerId,
      productName,
      quantity: parseFloat(quantity),
      unitPrice: parseFloat(unitPrice),
      additionalCosts: parseFloat(additionalCosts),
      validUntil
    })
  });
  
  const data = await response.json();
  
  if (data.success) {
    alert(`Pricing created! Final Estimate: $${data.finalEstimate}`);
    loadPricingEstimations(); // Refresh list
  } else {
    alert(data.message);
  }
}
```

### File Upload
```javascript
async function uploadFile() {
  const token = localStorage.getItem('token');
  const customerId = window.currentCustomerId;
  const fileInput = document.getElementById('fileInput');
  const category = document.getElementById('category').value;
  const description = document.getElementById('description').value;
  
  if (!fileInput.files[0]) {
    alert('Please select a file');
    return;
  }
  
  const formData = new FormData();
  formData.append('file', fileInput.files[0]);
  formData.append('customerId', customerId);
  formData.append('category', category);
  formData.append('description', description);
  
  const response = await fetch('http://localhost:5001/api/manufacturing/files/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });
  
  const data = await response.json();
  
  if (data.success) {
    alert('File uploaded successfully!');
    loadFiles(); // Refresh file list
    fileInput.value = ''; // Clear input
  } else {
    alert(data.message);
  }
}
```

### View All Data
```javascript
async function loadAllData() {
  const token = localStorage.getItem('token');
  const customerId = window.currentCustomerId;
  
  const response = await fetch(`http://localhost:5001/api/manufacturing/all-data/${customerId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const data = await response.json();
  
  if (data.success) {
    // Display customer info
    document.getElementById('customerInfo').innerHTML = `
      <h3>${data.customer.customerName}</h3>
      <p>Email: ${data.customer.email}</p>
      <p>Phone: ${data.customer.phone}</p>
    `;
    
    // Display summary
    document.getElementById('summary').innerHTML = `
      <div>Products: ${data.summary.totalProducts}</div>
      <div>Requirements: ${data.summary.totalRequirements}</div>
      <div>Estimations: ${data.summary.totalEstimations}</div>
      <div>Files: ${data.summary.totalFiles}</div>
    `;
    
    // Display products
    displayProducts(data.products);
    
    // Display requirements
    displayRequirements(data.requirements);
    
    // Display estimations
    displayEstimations(data.estimations);
    
    // Display files
    displayFiles(data.files);
  }
}
```

---

## 7. Implementation Steps & Timeline

### Phase 1: Setup & Database (2 hours)
1. Create project folder: `mkdir manufacturing-backend && cd manufacturing-backend`
2. Initialize: `npm init -y`
3. Install dependencies: `npm install express mongoose bcryptjs jsonwebtoken dotenv cors multer`
4. Install dev: `npm install --save-dev nodemon`
5. Create folder structure
6. Create `.env` file
7. Create all 6 models (Customer, Product, Requirement, Pricing, FileUpload)
8. Test MongoDB connection

### Phase 2: Middleware (30 minutes)
1. Copy auth middleware from HR module
2. Create `adminOnly.js` middleware
3. Create `upload.js` middleware (Multer config)
4. Test middleware with simple routes

### Phase 3: Customer Management (1.5 hours)
1. Create `routes/customers.js`
2. Implement CRUD operations (GET, POST, PUT, DELETE)
3. Test with Postman

### Phase 4: Products Module (1.5 hours)
1. Create `routes/products.js`
2. Implement CRUD operations
3. Test with Postman

### Phase 5: Requirements Module (1.5 hours)
1. Create `routes/requirements.js`
2. Implement CRUD operations
3. Test with Postman

### Phase 6: Pricing Module (1.5 hours)
1. Create `routes/pricing.js`
2. Implement CRUD operations
3. Implement auto-calculation logic (pre-save hook)
4. Test with Postman

### Phase 7: File Upload Module (2 hours)
1. Create `routes/files.js`
2. Implement upload, download, delete
3. Test file upload with Postman
4. Test file download
5. Verify file storage on disk

### Phase 8: View All Data (1 hour)
1. Create `routes/allData.js`
2. Implement combined query
3. Test with Postman

### Phase 9: Server Integration (30 minutes)
1. Create `server.js`
2. Connect all routes
3. Add error handling
4. Test all endpoints

### Phase 10: Frontend Integration (3-4 hours)
1. Update manufacturing.html with fetch calls
2. Implement customer dropdown
3. Implement 6 button handlers
4. Test each section
5. Add loading states
6. Add error handling

### Phase 11: Testing & Bug Fixes (2 hours)
1. Test complete workflow
2. Fix any bugs
3. Add validation
4. Clean up code

**Total Estimated Time**: 16-18 hours

---

## 8. Testing Guide with Postman

### 1. Create Admin User (Reuse from HR)
```
POST http://localhost:5001/api/auth/login
Body: {
  "email": "admin@test.com",
  "password": "admin123"
}
```
Copy token from response.

### 2. Create Customer
```
POST http://localhost:5001/api/manufacturing/customers
Headers: Authorization: Bearer <token>
Body: {
  "customerName": "ABC Corp",
  "email": "contact@abc.com",
  "phone": "1234567890",
  "company": "ABC Corporation"
}
```
Copy customerId from response.

### 3. Get All Customers
```
GET http://localhost:5001/api/manufacturing/customers
Headers: Authorization: Bearer <token>
```

### 4. Create Product
```
POST http://localhost:5001/api/manufacturing/products
Headers: Authorization: Bearer <token>
Body: {
  "customerId": "<customer-id>",
  "productName": "Widget A",
  "description": "High quality widget",
  "category": "Electronics",
  "quantity": 100
}
```

### 5. Get Products for Customer
```
GET http://localhost:5001/api/manufacturing/products/<customer-id>
Headers: Authorization: Bearer <token>
```

### 6. Create Pricing Estimation
```
POST http://localhost:5001/api/manufacturing/pricing
Headers: Authorization: Bearer <token>
Body: {
  "customerId": "<customer-id>",
  "productName": "Widget A",
  "quantity": 100,
  "unitPrice": 50,
  "additionalCosts": 500,
  "validUntil": "2026-01-18"
}
```

### 7. Create Requirement
```
POST http://localhost:5001/api/manufacturing/requirements
Headers: Authorization: Bearer <token>
Body: {
  "customerId": "<customer-id>",
  "requirementTitle": "Custom packaging",
  "description": "Need eco-friendly packaging",
  "priority": "high",
  "deadline": "2026-01-30"
}
```

### 8. Upload File
```
POST http://localhost:5001/api/manufacturing/files/upload
Headers: Authorization: Bearer <token>
Body: form-data
  - customerId: <customer-id>
  - category: requirement
  - description: Product specifications
  - file: [select file]
```

### 9. Get All Data for Customer
```
GET http://localhost:5001/api/manufacturing/all-data/<customer-id>
Headers: Authorization: Bearer <token>
```

---

## 9. What's NOT Included (Simplified)

❌ User approval workflow for requests  
❌ Email notifications  
❌ Audit logs  
❌ Version history  
❌ Complex validation rules  
❌ Multi-center support  
❌ Real-time updates  
❌ Advanced file preview  
❌ Export to PDF/Excel  
❌ Dashboard analytics  
❌ Search and advanced filtering  
❌ Batch operations  
❌ Role permissions beyond admin/employee  

---

## 10. What IS Included (Simple & Working)

✅ Admin-only access to manufacturing module  
✅ Customer management (CRUD)  
✅ Product management (CRUD)  
✅ Customer requirements (CRUD)  
✅ Pricing estimations with auto-calculation  
✅ File upload/download/delete  
✅ View all data (combined view)  
✅ Customer-specific data filtering  
✅ File storage by customer  
✅ JWT authentication  
✅ MongoDB integration  
✅ Basic validation  

---

## 11. Integration with Existing System

### Reuse Components from HR Module

1. **Auth System**: 
   - Copy `middleware/auth.js` from HR module
   - Use same JWT secret
   - Same user collection (users already have role field)

2. **Database Connection**:
   - Copy `config/db.js`
   - Update MongoDB URI in .env

3. **Server Structure**:
   - Similar structure to HR module
   - Different port (5001 vs 5000)

### Combined Dashboard Flow

```
Dashboard
  ├── HR Button → HR Module (Port 5000)
  └── Manufacturing Button → Manufacturing Module (Port 5001)
```

### Frontend Updates

Update your dashboard.html:
```javascript
// Check user role
const userRole = localStorage.getItem('userRole');

// Show/hide buttons based on role
if (userRole === 'admin') {
  document.getElementById('hrButton').style.display = 'block';
  document.getElementById('manufacturingButton').style.display = 'block';
} else {
  // Employee only sees HR
  document.getElementById('hrButton').style.display = 'block';
  document.getElementById('manufacturingButton').style.display = 'none';
}
```

---

## 12. Project Checklist

**Setup**:
- [ ] Project folder created
- [ ] Dependencies installed
- [ ] MongoDB running
- [ ] .env configured

**Backend**:
- [ ] All 6 models created
- [ ] Auth middleware working
- [ ] Admin middleware working
- [ ] Upload middleware configured
- [ ] Customer routes complete
- [ ] Product routes complete
- [ ] Requirement routes complete
- [ ] Pricing routes complete
- [ ] File routes complete
- [ ] All-data route complete
- [ ] Server running on port 5001

**Testing**:
- [ ] Can create customers
- [ ] Can create products
- [ ] Can create requirements
- [ ] Can create pricing estimations
- [ ] Can upload files
- [ ] Can download files
- [ ] Can get all data for customer
- [ ] Admin-only access verified

**Frontend**:
- [ ] Customer dropdown working
- [ ] Add customer form working
- [ ] Product summary page working
- [ ] Pricing estimation page working
- [ ] Requirements page working
- [ ] File storage page working
- [ ] View all data page working
- [ ] All buttons disabled until customer selected

---

## 13. Common Issues & Solutions

### Issue 1: File Upload Fails
**Solution**: 
- Check uploads directory exists
- Check MAX_FILE_SIZE in .env
- Verify file type is allowed in fileFilter

### Issue 2: Can't Access Manufacturing Routes
**Solution**: 
- Verify user has admin role
- Check JWT token is valid
- Verify adminOnly middleware is applied

### Issue 3: Customer Dropdown Empty
**Solution**:
- Check token in localStorage
- Verify customers exist in database
- Check CORS configuration

### Issue 4: Files Not Downloading
**Solution**:
- Check file exists on disk
- Verify filePath in database is correct
- Check file permissions

---

## 14. Future Enhancements (Optional)

If you want to add later:
1. Search and filter customers
2. Pagination for large datasets
3. Export data to Excel/PDF
4. Dashboard with charts
5. Email notifications for new requirements
6. File preview (for images/PDFs)
7. Bulk operations
8. Request approval workflow
9. Customer portal (read-only access for customers)
10. Activity timeline

---

**END OF MANUFACTURING IMPLEMENTATION PLAN**

This plan converts your existing PHP/MySQL manufacturing system to Node.js/Express/MongoDB while keeping it simple and student-friendly. Estimated implementation time: 16-18 hours for a complete working system.
