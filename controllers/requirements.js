const CustomerRequirement = require('../model/CustomerRequirement');
const Customer = require('../model/Customer');

// Customer Requirement Controllers

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function escapeRegExp(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findCustomerForUser(user) {
  if (!user || user.role !== 'employee') {
    return null;
  }

  const email = normalizeText(user.email);
  if (email) {
    const customerByEmail = await Customer.findOne({
      email: new RegExp(`^${escapeRegExp(user.email)}$`, 'i')
    });
    if (customerByEmail) {
      return customerByEmail;
    }
  }

  return null;
}

const getRequirementsByCustomer = async (req, res) => {
  try {
    if (req.user && req.user.role === 'employee') {
      const loggedInCustomer = await findCustomerForUser(req.user);
      if (!loggedInCustomer) {
        return res.json({ success: true, requirements: [] });
      }

      if (String(loggedInCustomer._id) !== String(req.params.customerId)) {
        return res.status(403).json({ success: false, message: 'You can only view requirements for your customer account' });
      }
    }

    const requirements = await CustomerRequirement.find({ customerId: req.params.customerId })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, requirements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createRequirement = async (req, res) => {
  try {
    const { customerId, requirementTitle, description, deadline, notes } = req.body;
    
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    
    const requirement = new CustomerRequirement({
      customerId,
      customerName: customer.customerName,
      requirementTitle,
      description,
      deadline: deadline || null,
      notes: notes || ''
    });
    
    await requirement.save();
    
    res.status(201).json({
      success: true,
      message: 'Requirement created successfully',
      requirementId: requirement._id
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateRequirement = async (req, res) => {
  try {
    const { requirementTitle, description, deadline, notes } = req.body;
    
    const requirement = await CustomerRequirement.findById(req.params.requirementId);
    if (!requirement) {
      return res.status(404).json({ success: false, message: 'Requirement not found' });
    }
    
    if (requirementTitle) requirement.requirementTitle = requirementTitle;

    if (description !== undefined) requirement.description = description;

    if (deadline !== undefined) requirement.deadline = deadline;

    if (notes !== undefined) requirement.notes = notes;
    
    
    await requirement.save();
    
    res.json({ success: true, message: 'Requirement updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteRequirement = async (req, res) => {
  try {
    const requirement = await CustomerRequirement.findByIdAndDelete(req.params.requirementId);
    
    if (!requirement) {
      return res.status(404).json({ success: false, message: 'Requirement not found' });
    }
    
    res.json({ success: true, message: 'Requirement deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getRequirementsByCustomer,
  createRequirement,
  updateRequirement,
  deleteRequirement
};
