const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
const { successResponse, errorResponse } = require('../utils/response');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/constants');
const logger = require('../utils/logger');

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return errorResponse(res, 'Username and password are required', 400);
    }
    
    // Find user by username or email
    const user = await UserModel.findByUsername(username) || 
                  await UserModel.findByEmail(username);
    
    if (!user) {
      return errorResponse(res, 'Invalid credentials', 401);
    }
    
    if (!user.is_active) {
      return errorResponse(res, 'Account is disabled', 401);
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return errorResponse(res, 'Invalid credentials', 401);
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    // Remove sensitive data
    const { password_hash, ...userWithoutPassword } = user;
    
    logger.info(`User logged in: ${user.username} (${user.role})`);
    
    return successResponse(res, {
      user: userWithoutPassword,
      token,
      expires_in: JWT_EXPIRES_IN
    }, 'Login successful');
    
  } catch (error) {
    next(error);
  }
};

exports.register = async (req, res, next) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;
    
    if (!username || !email || !password) {
      return errorResponse(res, 'Username, email and password are required', 400);
    }
    
    if (password.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters', 400);
    }
    
    // Check if user already exists
    const existingUser = await UserModel.findByUsername(username) ||
                         await UserModel.findByEmail(email);
    
    if (existingUser) {
      return errorResponse(res, 'Username or email already exists', 409);
    }
    
    // Hash password
    const password_hash = await bcrypt.hash(password, 12);
    
    // Create user
    const user = await UserModel.create({
      username,
      email,
      password_hash,
      first_name,
      last_name
    });
    
    // Remove sensitive data
    const { password_hash: _, ...userWithoutPassword } = user;
    
    logger.info(`New user registered: ${username}`);
    
    return successResponse(res, userWithoutPassword, 'Registration successful', 201);
    
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.user.id);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }
    
    // Remove sensitive data
    const { password_hash, ...userWithoutPassword } = user;
    
    return successResponse(res, userWithoutPassword);
    
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const user = await UserModel.findById(req.user.id);
    
    if (!user || !user.is_active) {
      return errorResponse(res, 'User not found or inactive', 404);
    }
    
    // Generate new token
    const token = jwt.sign(
      { 
        id: user.id, 
        username: user.username, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    
    return successResponse(res, { token, expires_in: JWT_EXPIRES_IN });
    
  } catch (error) {
    next(error);
  }
};