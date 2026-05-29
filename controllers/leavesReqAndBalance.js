const {LeaveRequest,LeaveBalance}= require('../model/leaveReqAndBalance');
const User = require('../model/users'); // Add this to get user details

const DEFAULT_LEAVE_BALANCE = {
    el: 15,
    cl: 7,
    sl: 7
};


const handleLeaveRequest= async(req,res)=>{
    console.log('Leave Request Body:', req.body);
    console.log('Authenticated User:', req.user);
    
    // Check if user is authenticated
    if(!req.user){
        return res.status(401).json({
            error: "Unauthorized",
            message: "You must be logged in to request leave. Please signin first."
        });
    }
    
    // Get userId from authenticated user
    const userId = req.user.id;
    const {startDate, endDate, totalDays, reason, type}= req.body;
    
    // Validate all required fields
    if(!startDate || !endDate || totalDays==null || !reason || !type){
        return res.status(400).json({
            error: "All fields are required",
            message: "Make sure you send: startDate, endDate, totalDays, reason, type",
            received: {startDate, endDate, totalDays, reason, type}
        });
    }
    
    // Validate type is one of: casual, earned
    const validTypes = ['casual', 'earned'];
    if(!validTypes.includes(type)){
        return res.status(400).json({
            error: "Invalid leave type",
            message: "Type must be one of: casual, earned",
            received: type
        });
    }
    
    try{
        // Get user's name from database
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({
                error: "User not found",
                message: "Could not find user details"
            });
        }
        
        // Create leave request with name
        const newLeaveRequest= await LeaveRequest.create({
            userId,
            name: user.name, // Add the user's name
            startDate,
            endDate,
            totalDays,
            reason,
            type,
        });
        
        return res.status(201).json({
            message: "Leave request created successfully",
            leaveRequest: newLeaveRequest
        });
    } catch(error){
        console.log('Leave Request Error:', error);
        return res.status(500).json({
            error: "Internal server error",
            details: error.message
        });
    }
};


const handleLeaveBalance= async(req,res)=>{
    // Get userId from authenticated user (set by authentication middleware)
    console.log('req.user:', req.user);  // Debug: see what authentication set
    
    if(!req.user){
        return res.status(401).json({
            error: "Unauthorized",
            message: "You must be logged in to view leave balance. Please signin first."
        });
    }
    
    const userId = req.user.id;  // Get from authenticated user
    console.log('Leave Balance Request - userId from token:', userId);
    
    try{
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({
                error: "User not found",
                message: "Could not find user details"
            });
        }

        let leaveBalance= await LeaveBalance.findOne({userId});
        
        if(!leaveBalance){
            // Older employees may not have a balance row yet. Create it with standard defaults.
            leaveBalance = await LeaveBalance.create({
                userId,
                el: DEFAULT_LEAVE_BALANCE.el,
                cl: DEFAULT_LEAVE_BALANCE.cl,
                sl: DEFAULT_LEAVE_BALANCE.sl
            });
        } else if (typeof leaveBalance.sl !== 'number') {
            // Older balance rows may be missing Sick Leave. Keep EL/CL and repair only SL.
            leaveBalance.sl = DEFAULT_LEAVE_BALANCE.sl;
            await leaveBalance.save();
        }
        
        const safeBalance = leaveBalance.toObject();
        safeBalance.el = typeof safeBalance.el === 'number' ? safeBalance.el : DEFAULT_LEAVE_BALANCE.el;
        safeBalance.cl = typeof safeBalance.cl === 'number' ? safeBalance.cl : DEFAULT_LEAVE_BALANCE.cl;
        safeBalance.sl = typeof safeBalance.sl === 'number' ? safeBalance.sl : DEFAULT_LEAVE_BALANCE.sl;

        return res.status(200).json({
            message: "Leave balance retrieved successfully",
            balance: safeBalance
        });
    } catch(error){
        console.log('Leave Balance Error:', error);
        return res.status(500).json({
            error: "Internal server error",
            details: error.message
        });
    }
};




module.exports={handleLeaveRequest, handleLeaveBalance};
