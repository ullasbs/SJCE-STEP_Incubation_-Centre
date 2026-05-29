const express = require('express');
const { createHash, randomBytes } = require('crypto');
const User= require('../model/users');
const {LeaveBalance} = require('../model/leaveReqAndBalance');
const { sendPasswordResetEmail } = require('../services/email');

const router = express.Router();




const handleSignup = async(req, res) => {
  const { name, password, email } = req.body;
  if(!name || !password || !email){
    return res.status(400).json({ error: 'Name, password, and email are required' });
  }
  try{
    // Check if user already exists
    const existingUser = await User.findOne({ email: email });
    if(existingUser){
      return res.status(400).json({ error: 'User with this email already exists' });
    }
    
    // Create new user
    const newUser = await User.create({ 
      name: name,
      email: email,
      password: password 
    });
    
    // Automatically create default leave balance for new user
    const defaultLeaveBalance = await LeaveBalance.create({
         name: name,
      email: email,
      userId: newUser._id,
      el: 15,  // Earned Leave
      cl: 7,   // Casual Leave
      sl: 7    // Sick Leave
    });
    
    console.log('User created with default leave balance:', {
      userId: newUser._id,
      name: newUser.name,
      leaveBalance: defaultLeaveBalance
    });
    
    return res.status(201).json({ 
      message: 'User created successfully with default leave balance',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email
      },
      leaveBalance: {
        el: 15,
        cl: 7,
        sl: 7
      }
    });
  }
  catch(error){
    console.log('Signup Error:', error);  // Log the actual error
    
    // Handle duplicate email error from MongoDB
    if(error.code === 11000){
      return res.status(400).json({ error: 'User with this email already exists' });
    }
    
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message  // Send error details for debugging
    });
  }
}




const handleSignin=async(req,res)=>{
    const { email, password } = req.body;
    if(!email || !password){
      return res.status(400).json({ error: 'Email and password are required' });
    }
    try{
        const token= await User.matchThePasswordAndGenerateToken(email,password);
        if(!token){
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const user = await User.findOne({ email });
        return res.cookie("token",token).status(200).json({ 
            message: 'Signin successful', 
            token,
            role: user.role,
            name: user.name
        });
    }
    catch(error){
        return res.status(401).json({ error: 'Invalid email or password' });
    }
}

// Simple function to verify if token is valid
const handleVerifyToken = async(req, res) => {
    // Check if user was authenticated by middleware
    if (!req.user) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid or expired token'
        });
    }
    
    // The auth middleware already verified the token
    // If we reached here, token is valid
    return res.status(200).json({ 
        success: true, 
        message: 'Token is valid',
        user: req.user // Send user info from token
    });
}

// Request a password reset link (generic response to avoid account lookup)
const handleRequestPasswordReset = async (req, res) => {
  const payload = req.body || {};
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';

  // Basic validation for email input
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  const genericResponse = {
    message: 'If that email is registered, a reset link has been sent.'
  };

  try {
    // Find the user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json(genericResponse);
    }

    // Create a secure random token
    const resetToken = randomBytes(32).toString('hex');

    // Hash the token before saving it to the database
    const resetTokenHash = createHash('sha256').update(resetToken).digest('hex');

    // Store the hashed token and expiry time (15 minutes)
    user.resetPasswordTokenHash = resetTokenHash;
    user.resetPasswordTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    // Build a reset link (new-password page will be added later)
    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:8000';
    const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;

    try {
      await sendPasswordResetEmail({
        toEmail: user.email,
        userName: user.name,
        resetLink
      });
    } catch (mailError) {
      console.error('Password reset email error:', mailError);
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error('Forgot password error:', error);
    // Always return the same message to avoid account enumeration
    return res.status(200).json(genericResponse);
  }
}

// Verify a reset token before showing the reset form
const handleVerifyResetToken = async (req, res) => {
  const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';

  if (!token) {
    return res.status(400).json({ success: false, message: 'Reset token is required.' });
  }

  const tokenHash = createHash('sha256').update(token).digest('hex');

  try {
    // Look up the user by hashed token (plain token is never stored)
    const user = await User.findOne({ resetPasswordTokenHash: tokenHash });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is invalid or has already been used.'
      });
    }

    if (!user.resetPasswordTokenExpires || user.resetPasswordTokenExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Reset token has expired. Please request a new one.'
      });
    }

    return res.status(200).json({ success: true, message: 'Reset token is valid.' });
  } catch (error) {
    console.error('Verify reset token error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while verifying reset token.'
    });
  }
}

// Reset password using a valid token
const handleResetPassword = async (req, res) => {
  const payload = req.body || {};
  const token = typeof payload.token === 'string' ? payload.token.trim() : '';
  const newPassword = typeof payload.password === 'string' ? payload.password : '';

  if (!token || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Reset token and new password are required.'
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.'
    });
  }

  const tokenHash = createHash('sha256').update(token).digest('hex');

  try {
    // Find the user by the hashed token
    const user = await User.findOne({ resetPasswordTokenHash: tokenHash });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Reset token is invalid or has already been used.'
      });
    }

    if (!user.resetPasswordTokenExpires || user.resetPasswordTokenExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Reset token has expired. Please request a new one.'
      });
    }

    // Update password using the existing hashing logic in the User model
    user.password = newPassword;

    // Clear the reset token so it cannot be reused
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordTokenExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful. Please login again.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while resetting password.'
    });
  }
}


module.exports = {  handleSignup,
    handleSignin,
  handleVerifyToken,
  handleRequestPasswordReset,
  handleVerifyResetToken,
  handleResetPassword
};