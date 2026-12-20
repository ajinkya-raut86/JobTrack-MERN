const { body } = require('express-validator');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { checkValidation } = require('./authController');

// ---------- Validation rules ----------
const updateProfileValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

// ---------- Controllers ----------

// @desc    Update name and email
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  checkValidation(req, res);

  const { name, email } = req.body;

  if (email !== req.user.email) {
    const emailTaken = await User.findOne({ email, _id: { $ne: req.user._id } });
    if (emailTaken) {
      res.status(409);
      throw new Error('This email is already used by another account');
    }
  }

  const user = await User.findById(req.user._id);
  user.name = name;
  user.email = email;
  await user.save();

  res.status(200).json({ success: true, message: 'Profile updated successfully', user });
});

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  checkValidation(req, res);

  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    // 400 (not 401) so the frontend does not treat it as an expired session
    res.status(400);
    throw new Error('Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    res.status(400);
    throw new Error('New password must be different from the current password');
  }

  user.password = newPassword; // hashed by the pre-save hook
  await user.save();

  res.status(200).json({ success: true, message: 'Password changed successfully' });
});

module.exports = { updateProfile, changePassword, updateProfileValidation, changePasswordValidation };
