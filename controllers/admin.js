const { LeaveRequest, LeaveBalance } = require('../model/leaveReqAndBalance');
const User = require('../model/users');

const DEFAULT_LEAVE_BALANCE = {
    el: 15,
    cl: 7,
    sl: 7
};

const handleFetchRequests= async(req,res)=>{
    try {
        // Populate userId with name field from User model
        const requests = await LeaveRequest.find({})
            .populate('userId', 'name')
            .sort({ createdAt: -1 })
            .limit(25);
        
        // Transform data to include employee name
        const requestsWithNames = requests.map(request => {
            const requestObj = request.toObject();
            // Check if userId was populated (it's an object with name)
            if (requestObj.userId && typeof requestObj.userId === 'object' && requestObj.userId.name) {
                requestObj.employeeName = requestObj.userId.name;
            } else {
                // Fallback to the name field stored directly in the request
                requestObj.employeeName = requestObj.name || 'Unknown';
            }
            return requestObj;
        });
        
        res.status(200).json({ success: true, data: requestsWithNames });
    } catch (error) {
        console.error('Error fetching requests:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
}

// Get all employees (only NAMES - simple array)
const handleGetEmployees = async(req, res) => {
    try {
        // Find all users with role 'employee'
        const employees = await User.find({ role: 'employee' }).select('name');
        
        // Return just an array of names (not objects!)
        const employeeNames = employees.map(emp => emp.name);
        
        res.status(200).json({ 
            success: true, 
            employees: employeeNames  // Just names: ["John", "Sarah"]
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching employees' 
        });
    }
}

// Get leave balance for a specific employee
// NEW FUNCTION: Get employee leave balance BY NAME (simple version)
const handleGetEmployeeBalanceByName = async(req, res) => {
    try {
        // Step 1: Get employee name from URL
        const employeeName = req.params.employeeName;
        
        // Step 2: Find employee by name (not ID)
        const employee = await User.findOne({ 
            name: employeeName, 
            role: 'employee' 
        });
        
        if (!employee) {
            return res.status(404).json({ 
                success: false, 
                message: 'Employee not found' 
            });
        }
        
        // Step 3: Now use employee's ID to find their leave balance
        let balance = await LeaveBalance.findOne({ userId: employee._id });
        
        if (!balance) {
            // Older employees may not have a balance row yet, so create the standard defaults.
            balance = await LeaveBalance.create({
                userId: employee._id,
                el: DEFAULT_LEAVE_BALANCE.el,
                cl: DEFAULT_LEAVE_BALANCE.cl,
                sl: DEFAULT_LEAVE_BALANCE.sl
            });
        } else if (typeof balance.sl !== 'number') {
            // Older balance rows may be missing Sick Leave. Keep EL/CL and repair only SL.
            balance.sl = DEFAULT_LEAVE_BALANCE.sl;
            await balance.save();
        }

        // Step 4: Send back the balance
        res.status(200).json({ 
            success: true,
            employeeName: employee.name,
            userId: employee._id, // Include userId for updates
            balance: {
                el: typeof balance.el === 'number' ? balance.el : DEFAULT_LEAVE_BALANCE.el,
                cl: typeof balance.cl === 'number' ? balance.cl : DEFAULT_LEAVE_BALANCE.cl,
                sl: typeof balance.sl === 'number' ? balance.sl : DEFAULT_LEAVE_BALANCE.sl
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching employee balance' 
        });
    }
}

// Update leave balance for an employee
const handleUpdateLeaveBalance = async(req, res) => {
    try {
        const { userId, el, cl, sl } = req.body;
        
        if(!userId){
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        const parsedEl = Number(el);
        const parsedCl = Number(cl);
        const parsedSl = sl === undefined || sl === '' ? DEFAULT_LEAVE_BALANCE.sl : Number(sl);

        if (Number.isNaN(parsedEl) || Number.isNaN(parsedCl) || Number.isNaN(parsedSl)) {
            return res.status(400).json({ success: false, message: 'EL, CL and SL must be valid numbers' });
        }

        if (parsedEl < 0 || parsedCl < 0 || parsedSl < 0) {
            return res.status(400).json({ success: false, message: 'Leave balances cannot be negative' });
        }
        
        // Find and update or create new balance
        const balance = await LeaveBalance.findOneAndUpdate(
            { userId },
            { el: parsedEl, cl: parsedCl, sl: parsedSl },
            { new: true, upsert: true, setDefaultsOnInsert: true }
        );
        
        res.status(200).json({ 
            success: true, 
            message: 'Leave balance updated successfully',
            balance 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Error updating leave balance' 
        });
    }
}

// Create a new admin account (admin only)
const handleCreateAdmin = async (req, res) => {
    try {
        const payload = req.body || {};
        const name = typeof payload.name === 'string' ? payload.name.trim() : '';
        const email = typeof payload.email === 'string' ? payload.email.trim() : '';
        const password = typeof payload.password === 'string' ? payload.password : '';

        const errors = [];

        // Basic validation to avoid empty or invalid inputs
        if (!name) {
            errors.push('Name is required');
        }
        if (!email) {
            errors.push('Email is required');
        } else {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                errors.push('Email format is invalid');
            }
        }
        if (!password) {
            errors.push('Password is required');
        } else if (password.length < 6) {
            errors.push('Password must be at least 6 characters long');
        }

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Create the admin user using the existing password hashing logic
        const newAdmin = await User.create({
            name,
            email,
            password,
            role: 'admin'
        });

        return res.status(201).json({
            success: true,
            message: 'Admin created successfully',
            admin: {
                id: newAdmin._id,
                name: newAdmin.name,
                email: newAdmin.email,
                role: newAdmin.role
            }
        });
    } catch (error) {
        console.error('Create Admin Error:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error',
            details: error.message
        });
    }
};

module.exports = {
    handleFetchRequests,
    handleGetEmployees,
    handleGetEmployeeBalanceByName,
    handleUpdateLeaveBalance,
    handleCreateAdmin
};
