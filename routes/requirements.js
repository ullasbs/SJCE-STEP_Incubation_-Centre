const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const {
  getRequirementsByCustomer,
  createRequirement,
  updateRequirement,
  deleteRequirement
} = require('../controllers/requirements');

// All routes require authentication and admin/employee authorization
const authMiddleware = authentication();
const authorizedMiddleware = authorization(['admin', 'employee']);

router.use(authMiddleware);
router.use(authorizedMiddleware);

// Customer Requirement Routes
router.get('/:customerId', getRequirementsByCustomer);
router.post('/', createRequirement);
router.put('/:requirementId', updateRequirement);
router.delete('/:requirementId', deleteRequirement);

module.exports = router;
