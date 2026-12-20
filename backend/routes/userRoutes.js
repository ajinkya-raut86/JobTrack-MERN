const express = require('express');
const {
  updateProfile,
  changePassword,
  updateProfileValidation,
  changePasswordValidation,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.put('/profile', updateProfileValidation, updateProfile);
router.put('/change-password', changePasswordValidation, changePassword);

module.exports = router;
