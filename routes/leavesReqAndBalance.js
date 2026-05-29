



const router = require('express').Router();
const {handleLeaveRequest, handleLeaveBalance} = require('../controllers/leavesReqAndBalance');
const {authorization} = require('../middlewares/auth');

// Leave routes - require employee role
router.post('/requestLeave', authorization('employee'), handleLeaveRequest);
router.get('/leaveBalance', authorization('employee'), handleLeaveBalance);

module.exports = router;    