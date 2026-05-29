const mongoose= require('mongoose');


const leaveRequestSchema= new mongoose.Schema({
   userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
   name:{
        type: String,
        required: true,
    },
    startDate:{
        type: Date,
        required: true, 
    },
    endDate:{
        type: Date, 
        required: true,
    },
    totalDays:{
        type: Number,
        required: true,
    },
    reason:{    
        type: String,
        required: true,
    },
    createdAt:{
        type: Date,
        default: Date.now,  
    },
   
    type:{
        type: String,
        enum: ['casual', 'earned'],
        required: true,
    }
},
{timestamps: true}
);



const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);


const leaveBalanceSchema= new mongoose.Schema({ 
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
   el:{
        type: Number,
        required: true, 
   },
    cl:{
        type: Number,
        required: true,
    },
    sl:{
        type: Number,
        required: true,
        default: 7,
    },
    },{timestamps: true }
);

const LeaveBalance= mongoose.model('LeaveBalance',leaveBalanceSchema);










module.exports = { LeaveRequest, LeaveBalance };
