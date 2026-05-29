const express= require('express');
const app= express();
const bodyParser= require('body-parser');
const mongoose= require('mongoose');
require('dotenv').config();
const {authentication,authorization}= require('./middlewares/auth');
const cookieParser=require('cookie-parser');
const userSignupSignin= require('./routes/users');
const leaveReqAndBalance= require('./routes/leavesReqAndBalance');
const handleAdminRole= require('./routes/adminRoles');
// Manufacturing routes - separated by category
const customersRoutes = require('./routes/customers');
const productsRoutes = require('./routes/products');
const requirementsRoutes = require('./routes/requirements');
const pricingRoutes = require('./routes/pricing');
const filesRoutes = require('./routes/files');
const allDataRoutes = require('./routes/allData');
const cors = require('cors');
const path = require('path');


const PORT= process.env.PORT || 8000;
const MONGO_URL= process.env.MONGO_URL || 'mongodb://localhost:27017/hr_db';




app.use(cors());

app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.urlencoded({extended:false}));

// Serve static files from Frontend directory
app.use(express.static(path.join(__dirname, 'Frontend')));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Authentication middleware - extracts user from token and sets req.user
app.use(authentication());

// Routes
app.use('/users',userSignupSignin);  // Signup/Signin are public (auth middleware allows them)
app.use('/leaves',leaveReqAndBalance);  // Leave routes need authentication
app.use('/api/admin',authorization("admin"),handleAdminRole);  // Admin routes

// Admin-only page to create new admins
app.get('/admin/create-admin', authorization('admin'), (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'create_admin.html'));
});

// Public reset password page (token is verified by the backend APIs)
app.get('/reset-password', (req, res) => {
    res.sendFile(path.join(__dirname, 'Frontend', 'reset_password.html'));
});
// Manufacturing routes (admin only) - separated by category
app.use('/api/manufacturing/customers', customersRoutes);
app.use('/api/manufacturing/products', productsRoutes);
app.use('/api/manufacturing/requirements', requirementsRoutes);
app.use('/api/manufacturing/pricing', pricingRoutes);
app.use('/api/manufacturing/files', filesRoutes);
app.use('/api/manufacturing/all-data', allDataRoutes);




mongoose.connect("mongodb://localhost:27017/hr_db")
.then(()=>{
    app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`);
    });
    }).catch((err)=>{  console.log("Failed to connect to MongoDB due to the error:",err)
        });








