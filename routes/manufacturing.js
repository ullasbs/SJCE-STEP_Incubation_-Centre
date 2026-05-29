const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const {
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
} = require('../controllers/manufacturing');

// All routes require authentication and admin authorization
const authMiddleware = authentication();
const adminMiddleware = authorization('admin');

router.use(authMiddleware);
router.use(adminMiddleware);

// Customer Routes
router.get('/customers', getAllCustomers);
router.get('/customers/:customerId', getCustomerById);
router.post('/customers', createCustomer);

// Product Routes
router.get('/products/:customerId', getProductsByCustomer);
router.post('/products', createProduct);
router.put('/products/:productId', updateProduct);
router.delete('/products/:productId', deleteProduct);

// Customer Requirement Routes
router.get('/requirements/:customerId', getRequirementsByCustomer);
router.post('/requirements', createRequirement);
router.put('/requirements/:requirementId', updateRequirement);
router.delete('/requirements/:requirementId', deleteRequirement);

// Pricing Estimation Routes
router.get('/pricing/:customerId', getPricingByCustomer);
router.post('/pricing', createPricing);
router.put('/pricing/:estimationId', updatePricing);
router.delete('/pricing/:estimationId', deletePricing);

// File Upload Routes
router.get('/files/:customerId', getFilesByCustomer);
router.post('/files/upload', upload.single('file'), uploadFile);
router.get('/files/download/:fileId', downloadFile);
router.delete('/files/:fileId', deleteFile);

// View All Data Route
router.get('/all-data/:customerId', getAllDataByCustomer);

module.exports = router;
