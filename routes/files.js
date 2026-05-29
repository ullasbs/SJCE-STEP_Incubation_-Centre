const express = require('express');
const router = express.Router();
const { authentication, authorization } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const {
  getFilesByCustomer,
  uploadFile,
  downloadFile,
  deleteFile
} = require('../controllers/files');

// All routes require authentication and admin/employee authorization
const authMiddleware = authentication();
const authorizedMiddleware = authorization(['admin', 'employee']);

router.use(authMiddleware);
router.use(authorizedMiddleware);

// File Upload Routes
router.get('/:customerId', getFilesByCustomer);
router.post('/upload', upload.single('file'), uploadFile);
router.get('/download/:fileId', downloadFile);
router.delete('/:fileId', deleteFile);

module.exports = router;
