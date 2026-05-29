const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const {
  getAllCustomers,
  getCustomerById,
  createCustomer
} = require('../controllers/customers');

// All routes require authentication
const authMiddleware = authentication();

router.use(authMiddleware);

// Customer Routes
router.get('/', authorization(['admin', 'employee']), getAllCustomers);
router.get('/:customerId', authorization(['admin', 'employee']), getCustomerById);
router.post('/', authorization('admin'), createCustomer);

module.exports = router;
