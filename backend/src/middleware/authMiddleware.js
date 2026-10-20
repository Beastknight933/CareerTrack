import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin.js';
import { config } from '../config/env.js';
import { sendError } from '../utils/responseHelper.js';

export const requireAdmin = async (req, res, next) => {
  try {
    let token = null;

    // Check Authorization header (Bearer token)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
    // Fallback to cookie if present
    else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return sendError(res, 401, 'Authentication required. No token provided.');
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendError(res, 401, 'Authentication token has expired. Please log in again.');
      }
      return sendError(res, 401, 'Invalid authentication token.');
    }

    // Verify admin still exists in database and is active
    const admin = await Admin.findById(decoded.id).select('+password');
    if (!admin) {
      return sendError(res, 401, 'Administrator account no longer exists.');
    }

    if (!admin.isActive) {
      return sendError(res, 403, 'Administrator account has been deactivated.');
    }

    // Attach admin info to request
    req.admin = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };

    next();
  } catch (error) {
    return sendError(res, 500, 'Authentication error: ' + error.message);
  }
};
