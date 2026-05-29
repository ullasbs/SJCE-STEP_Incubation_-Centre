const PricingEstimation = require('../model/PricingEstimation');
const Customer = require('../model/Customer');

// Pricing Estimation Controllers

const getPricingByCustomer = async (req, res) => {
  try {
    const estimations = await PricingEstimation.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, estimations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createPricing = async (req, res) => {
  try {
    const { 
      customerId, productId, productName, itemDescription, 
      quantity, unitPrice, additionalCosts, validUntil, notes 
    } = req.body;
    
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
      totalPrice: quantity * unitPrice,
      additionalCosts: additionalCosts || 0,
      finalEstimate: (quantity * unitPrice) + (additionalCosts || 0),
      validUntil: validUntil || null,
      notes: notes || ''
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
};

const updatePricing = async (req, res) => {
  try {
    const { 
      productName, itemDescription, quantity, unitPrice, 
      additionalCosts, validUntil, notes 
    } = req.body;
    
    const estimation = await PricingEstimation.findById(req.params.estimationId);
    if (!estimation) {
      return res.status(404).json({ success: false, message: 'Estimation not found' });
    }
    
    if (productName) estimation.productName = productName;
    if (itemDescription !== undefined) estimation.itemDescription = itemDescription;
    if (quantity !== undefined) estimation.quantity = quantity;
    if (unitPrice !== undefined) estimation.unitPrice = unitPrice;
    if (additionalCosts !== undefined) estimation.additionalCosts = additionalCosts;
    if (validUntil !== undefined) estimation.validUntil = validUntil;
    if (notes !== undefined) estimation.notes = notes;
    
    await estimation.save();
    
    res.json({ 
      success: true, 
      message: 'Pricing estimation updated successfully',
      finalEstimate: estimation.finalEstimate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deletePricing = async (req, res) => {
  try {
    const estimation = await PricingEstimation.findByIdAndDelete(req.params.estimationId);
    
    if (!estimation) {
      return res.status(404).json({ success: false, message: 'Estimation not found' });
    }
    
    res.json({ success: true, message: 'Pricing estimation deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPricingByCustomer,
  createPricing,
  updatePricing,
  deletePricing
};
