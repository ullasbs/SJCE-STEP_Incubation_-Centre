const Customer = require('../model/Customer');
const Product = require('../model/Product');
const CustomerRequirement = require('../model/CustomerRequirement');
const PricingEstimation = require('../model/PricingEstimation');
const FileUpload = require('../model/FileUpload');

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
  getAllDataByCustomer
};
