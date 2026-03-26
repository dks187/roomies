const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// Generate JWT token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// @desc    Register new user
// @route   POST /api/auth/signup
const signup = async (req, res, next) => {
  try {
    const { name, email, password, contact_no, user_type, city, street, occupation, move_in_date } = req.body;

    if (!name || !email || !password || !user_type) {
      throw new ApiError('name, email, password, and user_type are required', 400);
    }

    if (!['landlord', 'tenant'].includes(user_type)) {
      throw new ApiError('user_type must be either "landlord" or "tenant"', 400);
    }

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('user_id')
      .eq('email', email)
      .single();

    if (existingUser) {
      throw new ApiError('User with this email already exists', 400);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create base user
    const { data: newUser, error: userError } = await supabase
      .from('users')
      .insert([{
        name,
        email,
        password: hashedPassword,
        contact_no: contact_no || null
      }])
      .select('user_id, name, email, contact_no, created_at')
      .single();

    if (userError) {
      throw new ApiError('Error creating user: ' + userError.message, 500);
    }

    // Create role-specific record
    if (user_type === 'landlord') {
      const { error: landlordError } = await supabase
        .from('landlords')
        .insert([{
          landlord_id: newUser.user_id,
          city: city || null,
          street: street || null
        }]);

      if (landlordError) {
        // Rollback user creation
        await supabase.from('users').delete().eq('user_id', newUser.user_id);
        throw new ApiError('Error creating landlord profile: ' + landlordError.message, 500);
      }
    } else {
      const { error: tenantError } = await supabase
        .from('tenants')
        .insert([{
          tenant_id: newUser.user_id,
          occupation: occupation || null,
          move_in_date: move_in_date || null
        }]);

      if (tenantError) {
        await supabase.from('users').delete().eq('user_id', newUser.user_id);
        throw new ApiError('Error creating tenant profile: ' + tenantError.message, 500);
      }
    }

    const token = generateToken(newUser.user_id, user_type);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: { ...newUser, user_type },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError('Email and password are required', 400);
    }

    // Find user by email
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      throw new ApiError('Invalid email or password', 401);
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new ApiError('Invalid email or password', 401);
    }

    // Determine user role
    let user_type = null;
    const { data: landlord } = await supabase
      .from('landlords')
      .select('landlord_id')
      .eq('landlord_id', user.user_id)
      .single();

    if (landlord) {
      user_type = 'landlord';
    } else {
      const { data: tenant } = await supabase
        .from('tenants')
        .select('tenant_id')
        .eq('tenant_id', user.user_id)
        .single();

      if (tenant) {
        user_type = 'tenant';
      }
    }

    const token = generateToken(user.user_id, user_type);

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: { ...userWithoutPassword, user_type },
        token
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
