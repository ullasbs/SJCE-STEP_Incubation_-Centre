const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const {
  getProductsByCustomer,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/products');

// All routes require authentication and admin authorization
const authMiddleware = authentication();
const adminMiddleware = authorization('admin');

router.use(authMiddleware);
router.use(adminMiddleware);

// Product Routes
router.get('/:customerId', getProductsByCustomer);
router.post('/', createProduct);
router.put('/:productId', updateProduct);
router.delete('/:productId', deleteProduct);

module.exports = router;
