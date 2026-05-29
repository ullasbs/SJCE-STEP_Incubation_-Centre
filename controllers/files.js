const FileUpload = require('../model/FileUpload');
const Customer = require('../model/Customer');

// File Upload Controllers

async function findCustomerForUser(user) {
  if (!user || user.role !== 'employee' || !user.email) {
    return null;
  }

  const safeEmail = String(user.email).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return Customer.findOne({ email: new RegExp(`^${safeEmail}$`, 'i') });
}

function canEmployeeAccessCustomer(user, customerId, loggedInCustomer) {
  if (!user || user.role !== 'employee') {
    return true;
  }

  return loggedInCustomer && String(loggedInCustomer._id) === String(customerId);
}

const getFilesByCustomer = async (req, res) => {
  try {
    const loggedInCustomer = await findCustomerForUser(req.user);
    if (!canEmployeeAccessCustomer(req.user, req.params.customerId, loggedInCustomer)) {
      return res.status(403).json({ success: false, message: 'You can only view files for your customer account' });
    }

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

    const loggedInCustomer = await findCustomerForUser(req.user);
    if (!canEmployeeAccessCustomer(req.user, customerId, loggedInCustomer)) {
      return res.status(403).json({ success: false, message: 'You can only upload files for your customer account' });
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

    const loggedInCustomer = await findCustomerForUser(req.user);
    if (!canEmployeeAccessCustomer(req.user, fileUpload.customerId, loggedInCustomer)) {
      return res.status(403).json({ success: false, message: 'You can only download files for your customer account' });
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

    const loggedInCustomer = await findCustomerForUser(req.user);
    if (!canEmployeeAccessCustomer(req.user, fileUpload.customerId, loggedInCustomer)) {
      return res.status(403).json({ success: false, message: 'You can only delete files for your customer account' });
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

module.exports = {
  getFilesByCustomer,
  uploadFile,
  downloadFile,
  deleteFile
};
