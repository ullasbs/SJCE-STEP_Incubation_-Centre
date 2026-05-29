const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const {
  getPricingByCustomer,
  createPricing,
  updatePricing,
  deletePricing
} = require('../controllers/pricing');

// All routes require authentication and admin authorization
const authMiddleware = authentication();
const adminMiddleware = authorization('admin');

router.use(authMiddleware);
router.use(adminMiddleware);

// Pricing Estimation Routes
router.get('/:customerId', getPricingByCustomer);
router.post('/', createPricing);
router.put('/:estimationId', updatePricing);
router.delete('/:estimationId', deletePricing);

module.exports = router;
