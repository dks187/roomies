const jwt = require('jsonwebtoken');
const supabase = require('../config/db');
const { ApiError } = require('./errorHandler');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError('Not authorized - no token provided', 401);
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const { data: user, error } = await supabase
      .from('users')
      .select('user_id, name, email, contact_no')
      .eq('user_id', decoded.id)
      .single();

    if (error || !user) {
      throw new ApiError('Not authorized - user not found', 401);
    }

    // Attach user and role
    req.user = user;
    req.user.role = decoded.role; // 'landlord' or 'tenant'

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Not authorized - invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Not authorized - token expired' });
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    const roleAliases = {
      landlord: ['owner'],
      owner: ['landlord']
    };

    const expandedRoles = new Set(roles);
    roles.forEach((role) => {
      (roleAliases[role] || []).forEach((alias) => expandedRoles.add(alias));
    });

    if (!expandedRoles.has(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
