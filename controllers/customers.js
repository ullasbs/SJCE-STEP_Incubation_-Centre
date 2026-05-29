const Customer = require('../model/Customer');

// Customer Controllers

const getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    
    const formattedCustomers = customers.map(c => ({
      id: c._id,
      customerName: c.customerName,
      email: c.email,
      phone: c.phone,
      company: c.company,
      address: c.address,
      createdAt: c.createdAt
    }));
    
    res.json({ success: true, customers: formattedCustomers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.customerId);
    
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    res.json({ success: true, customer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCustomer = async (req, res) => {
  try {
    const { customerName, email, phone, company, address } = req.body;
    
    const customer = new Customer({
      customerName,
      email,
      phone,
      company: company || '',
      address: address || ''
    });
    
    await customer.save();
    
    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      customerId: customer._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer
};
