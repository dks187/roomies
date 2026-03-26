const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get chore assignments for a tenant/room
// @route   GET /api/chores
const getChoreAssignments = async (req, res, next) => {
  try {
    let query = supabase
      .from('chore_assignments')
      .select(`
        *,
        rooms ( room_id, room_number ),
        tenants:tenant_id (
          tenant_id,
          users:tenant_id ( name )
        )
      `)
      .order('assignment_id', { ascending: true });

    if (req.user.role === 'tenant') {
      query = query.eq('tenant_id', req.user.user_id);
    } else {
      // Landlord sees chores for their rooms
      const { data: rooms } = await supabase
        .from('rooms')
        .select('room_id')
        .eq('landlord_id', req.user.user_id);

      const roomIds = rooms ? rooms.map(r => r.room_id) : [];
      if (roomIds.length === 0) return res.json({ success: true, count: 0, data: [] });
      query = query.in('room_id', roomIds);
    }

    const { data, error } = await query;
    if (error) throw new ApiError('Error fetching chores: ' + error.message, 500);

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all chore names
// @route   GET /api/chores/list
const getChoreList = async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('chores').select('*');
    if (error) throw new ApiError('Error fetching chore list: ' + error.message, 500);

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Create chore assignment
// @route   POST /api/chores
const createChoreAssignment = async (req, res, next) => {
  try {
    const { chore_name, tenant_id, room_id } = req.body;

    if (!chore_name || !tenant_id || !room_id) {
      throw new ApiError('chore_name, tenant_id, and room_id are required', 400);
    }

    const { data, error } = await supabase
      .from('chore_assignments')
      .insert([{ chore_name, tenant_id, room_id, completion_status: 'Pending' }])
      .select()
      .single();

    if (error) throw new ApiError('Error creating chore: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Chore assigned', data });
  } catch (error) {
    next(error);
  }
};

// @desc    Update chore status
// @route   PUT /api/chores/:id
const updateChoreStatus = async (req, res, next) => {
  try {
    const { completion_status } = req.body;

    const { data, error } = await supabase
      .from('chore_assignments')
      .update({ completion_status })
      .eq('assignment_id', req.params.id)
      .select()
      .single();

    if (error) throw new ApiError('Error updating chore: ' + error.message, 500);

    res.json({ success: true, message: 'Chore updated', data });
  } catch (error) {
    next(error);
  }
};

// @desc    Request chore swap
// @route   POST /api/chores/swap
const requestChoreSwap = async (req, res, next) => {
  try {
    const { assignment_id } = req.body;

    if (!assignment_id) throw new ApiError('assignment_id is required', 400);

    const { data, error } = await supabase
      .from('chore_swap_requests')
      .insert([{ assignment_id, tenant_id: req.user.user_id, status: 'Pending' }])
      .select()
      .single();

    if (error) throw new ApiError('Error creating swap request: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Swap request submitted', data });
  } catch (error) {
    next(error);
  }
};

// @desc    Get swap requests
// @route   GET /api/chores/swaps
const getSwapRequests = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('chore_swap_requests')
      .select(`
        *,
        chore_assignments ( assignment_id, chore_name, room_id, completion_status ),
        tenants:tenant_id ( tenant_id, users:tenant_id ( name ) )
      `)
      .order('swap_request_id', { ascending: false });

    if (error) throw new ApiError('Error fetching swaps: ' + error.message, 500);

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getChoreAssignments, getChoreList, createChoreAssignment, updateChoreStatus, requestChoreSwap, getSwapRequests };
