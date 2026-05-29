const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  productName: {
    type: String,
    required: true
  },
  itemDescription: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true
  },
  unitPrice: {
    type: Number,
    required: true
  },
  totalPrice: {
    type: Number,
    required: true
  },
  additionalCosts: {
    type: Number,
    default: 0
  },
  finalEstimate: {
    type: Number,
    required: true
  },
  validUntil: {
    type: Date
  },
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate totals before saving
pricingSchema.pre('save', function(next) {
  this.totalPrice = this.quantity * this.unitPrice;
  this.finalEstimate = this.totalPrice + (this.additionalCosts || 0);
  this.updatedAt = Date.now();
  if (typeof next === 'function') {
    next();
  }
});

module.exports = mongoose.model('PricingEstimation', pricingSchema);
