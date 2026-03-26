const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get maintenance requests
// @route   GET /api/maintenance
const getRequests = async (req, res, next) => {
  try {
    const { status, priority } = req.query;
    let query;

    if (req.user.role === 'tenant') {
      query = supabase
        .from('maintenance_requests')
        .select(`
          *,
          rooms ( 
            room_id, 
            room_number, 
            rent_amount,
            landlords ( landlord_id, users ( name, email, contact_no ) )
          )
        `)
        .eq('tenant_id', req.user.user_id);
    } else {
      // Landlord sees requests for their rooms
      query = supabase
        .from('maintenance_requests')
        .select(`
          *,
          rooms ( room_id, room_number, rent_amount ),
          tenants:tenant_id (
            tenant_id,
            users:tenant_id ( name, email, contact_no )
          )
        `)
        .eq('landlord_id', req.user.user_id);
    }

    if (status) query = query.eq('status', status);
    if (priority) query = query.eq('priority', priority);
    query = query.order('created_at', { ascending: false });

    const { data: requests, error } = await query;
    if (error) throw new ApiError('Error fetching requests: ' + error.message, 500);

    res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    next(error);
  }
};

// @desc    Get maintenance request by ID
// @route   GET /api/maintenance/:id
const getRequestById = async (req, res, next) => {
  try {
    const { data: request, error } = await supabase
      .from('maintenance_requests')
      .select(`
        *,
        rooms ( 
          room_id, 
          room_number,
          landlords ( landlord_id, users ( name, email, contact_no ) )
        ),
        tenants:tenant_id ( tenant_id, users:tenant_id ( name, email, contact_no ) )
      `)
      .eq('req_id', req.params.id)
      .single();

    if (error || !request) throw new ApiError('Request not found', 404);

    res.json({ success: true, data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Create maintenance request (tenant only)
// @route   POST /api/maintenance
const createRequest = async (req, res, next) => {
  try {
    const { description, room_id, landlord_id, priority } = req.body;

    if (!description || !room_id || !landlord_id) {
      throw new ApiError('description, room_id, and landlord_id are required', 400);
    }

    const { data: request, error } = await supabase
      .from('maintenance_requests')
      .insert([{
        description,
        tenant_id: req.user.user_id,
        room_id,
        landlord_id,
        priority: priority || 'medium',
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw new ApiError('Error creating request: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Maintenance request submitted', data: request });
  } catch (error) {
    next(error);
  }
};

// @desc    Update maintenance request
// @route   PUT /api/maintenance/:id
const updateRequest = async (req, res, next) => {
  try {
    const { status, priority } = req.body;
    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    updateData.updated_at = new Date().toISOString();

    if (Object.keys(updateData).length <= 1) throw new ApiError('No fields to update', 400);

    const { data: request, error } = await supabase
      .from('maintenance_requests')
      .update(updateData)
      .eq('req_id', req.params.id)
      .select()
      .single();

    if (error) throw new ApiError('Error updating request: ' + error.message, 500);

    res.json({ success: true, message: 'Request updated', data: request });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRequests, getRequestById, createRequest, updateRequest };
