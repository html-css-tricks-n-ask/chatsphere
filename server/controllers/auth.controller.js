const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const generateTokenAndSetCookie = require('../utils/generateToken');
const { sendEmail } = require('../services/mail.service');

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new ApiError(400, 'Username, email and password are required');
  }

  // Check if username already exists
  const usernameExists = await User.findOne({ username });
  if (usernameExists) {
    throw new ApiError(400, 'Username is already taken');
  }

  // Check if email already exists
  const emailExists = await User.findOne({ email });
  if (emailExists) {
    throw new ApiError(400, 'Email is already registered');
  }

  const user = await User.create({
    username,
    email,
    password
  });

  // Strip password
  user.password = undefined;

  const token = generateTokenAndSetCookie(res, user._id);

  res.status(201).json(
    new ApiResponse(201, { user, token }, 'User registered successfully')
  );
});

// @desc    Login user & get token
// @route   POST /api/v1/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  // Find user and explicitly select password field
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Check if password matches
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  // Strip password
  user.password = undefined;

  const token = generateTokenAndSetCookie(res, user._id);

  res.status(200).json(
    new ApiResponse(200, { user, token }, 'User logged in successfully')
  );
});

// @desc    Logout user / clear cookie
// @route   POST /api/v1/auth/logout
// @access  Private
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });

  res.status(200).json(
    new ApiResponse(200, null, 'Logged out successfully')
  );
});

// @desc    Forgot Password - Request reset link
// @route   POST /api/v1/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, 'Email is required');
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, 'No user found with that email');
  }

  // Generate Reset Token
  const resetToken = crypto.randomBytes(20).toString('hex');

  // Hash token and set to database fields
  user.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // Set expire to 10 minutes
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  await user.save({ validateBeforeSave: false });

  // Create reset url
  const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/auth/reset-password/${resetToken}`;

  const message = `You are receiving this email because you (or someone else) have requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;
  const html = `
    <h3>Password Reset Request</h3>
    <p>Please click the link below or paste it in your browser to reset your password. This link is valid for 10 minutes.</p>
    <a href="${resetUrl}" target="_blank">${resetUrl}</a>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Password Reset Token',
      message,
      html
    });

    res.status(200).json(
      new ApiResponse(200, null, 'Email sent successfully')
    );
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save({ validateBeforeSave: false });

    throw new ApiError(500, 'Email could not be sent');
  }
});

// @desc    Reset Password
// @route   POST /api/v1/auth/reset-password/:token
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;

  if (!password) {
    throw new ApiError(400, 'Password is required');
  }

  // Get hashed token
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token');
  }

  // Set new password
  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  // Generate new token & login
  const token = generateTokenAndSetCookie(res, user._id);

  res.status(200).json(
    new ApiResponse(200, { user, token }, 'Password reset successfully')
  );
});

module.exports = {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword
};
