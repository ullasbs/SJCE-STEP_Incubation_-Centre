const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const {
  getAllDataByCustomer
} = require('../controllers/allData');

// All routes require authentication and admin authorization
const authMiddleware = authentication();
const adminMiddleware = authorization('admin');

router.use(authMiddleware);
router.use(adminMiddleware);

// View All Data Route
router.get('/:customerId', getAllDataByCustomer);

module.exports = router;
