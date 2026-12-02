
const mongoose = require('mongoose');
const User = require('../models/User');

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// GET LOGGED-IN USER PROFILE
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      'name email createdAt updatedAt'
    );

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    return res.status(200).json({
      user,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE LOGGED-IN USER PROFILE
const updateProfile = async (req, res, next) => {
  try {
    if (
      !req.body ||
      typeof req.body !== 'object' ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        message: 'Invalid request body',
      });
    }

    const allowedFields = ['name', 'email'];
    const keys = Object.keys(req.body);

    if (
      keys.length === 0 ||
      keys.some((key) => !allowedFields.includes(key))
    ) {
      return res.status(400).json({
        message: 'Only name and email can be updated',
      });
    }

    const updates = {};

    if (Object.hasOwn(req.body, 'name')) {
      if (
        typeof req.body.name !== 'string' ||
        !req.body.name.trim() ||
        req.body.name.trim().length > 100
      ) {
        return res.status(400).json({
          message: 'Enter a valid name',
        });
      }

      updates.name = req.body.name.trim();
    }

    if (Object.hasOwn(req.body, 'email')) {
      if (
        typeof req.body.email !== 'string' ||
        !isValidEmail(req.body.email.trim()) ||
        req.body.email.trim().length > 254
      ) {
        return res.status(400).json({
          message: 'Enter a valid email address',
        });
      }

      updates.email = req.body.email.trim().toLowerCase();
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select('name email createdAt updatedAt');

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
    }

    return res.status(200).json({
      message: 'Profile updated successfully',
      user,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This email address is already registered',
      });
    }

    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
