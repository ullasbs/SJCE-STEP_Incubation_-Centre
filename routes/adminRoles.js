

const router= require('express').Router();  
const {handleFetchRequests,handleUpdateLeaveBalance,handleGetEmployees,handleGetEmployeeBalanceByName,handleCreateAdmin}= require('../controllers/admin');

// Route to get all leave requests
router.get('/fetchReq', handleFetchRequests);


// Route to update leave balance

// Route to get all employees (only names)
router.get('/employees', handleGetEmployees);

// Route to get leave balance by employee NAME (not ID)
router.get('/employeeBalance/:employeeName', handleGetEmployeeBalanceByName);

router.post('/updateLeaveBalance', handleUpdateLeaveBalance);

// Create a new admin user
router.post('/create-admin', handleCreateAdmin);
  
module.exports= router;