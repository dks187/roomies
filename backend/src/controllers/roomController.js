const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get all rooms (with optional filters)
// @route   GET /api/rooms
const getAllRooms = async (req, res, next) => {
  try {
    const { min_price, max_price, search, landlord_id } = req.query;

    let query = supabase
      .from('rooms')
      .select('*')
      .order('room_id', { ascending: true });

    if (min_price) query = query.gte('rent_amount', parseFloat(min_price));
    if (max_price) query = query.lte('rent_amount', parseFloat(max_price));
    if (landlord_id) query = query.eq('landlord_id', parseInt(landlord_id));
    if (search) query = query.ilike('room_number', `%${search}%`);

    const { data: rooms, error } = await query;

    if (error) throw new ApiError('Error fetching rooms: ' + error.message, 500);

    // Get landlord IDs
    const uniqueLandlordIds = [...new Set(rooms.map(r => r.landlord_id).filter(Boolean))];
    
    if (uniqueLandlordIds.length === 0) {
      return res.json({ success: true, count: 0, data: [] });
    }

    // Fetch landlord data
    const { data: landlords, error: landlordsError } = await supabase
      .from('landlords')
      .select('landlord_id, city, street')
      .in('landlord_id', uniqueLandlordIds);

    if (landlordsError) throw new ApiError('Error fetching landlord data: ' + landlordsError.message, 500);

    // Fetch user data for landlords
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('user_id, name, email, contact_no')
      .in('user_id', uniqueLandlordIds);

    if (usersError) throw new ApiError('Error fetching user data: ' + usersError.message, 500);

    // Merge data
    const enrichedRooms = rooms.map(room => {
      const landlord = landlords?.find(l => l.landlord_id === room.landlord_id);
      const user = users?.find(u => u.user_id === room.landlord_id);
      
      return {
        ...room,
        landlords: landlord ? { ...landlord, users: user } : null
      };
    });

    res.json({ success: true, count: enrichedRooms.length, data: enrichedRooms });
  } catch (error) {
    next(error);
  }
};

// @desc    Get room by ID
// @route   GET /api/rooms/:id
const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get room
    const { data: room, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('room_id', id)
      .single();

    if (error || !room) throw new ApiError('Room not found', 404);

    // Get landlord data
    const { data: landlord } = await supabase
      .from('landlords')
      .select('landlord_id, city, street')
      .eq('landlord_id', room.landlord_id)
      .single();

    // Get landlord user data
    const { data: landlordUser } = await supabase
      .from('users')
      .select('user_id, name, email, contact_no')
      .eq('user_id', room.landlord_id)
      .single();

    room.landlords = landlord ? { ...landlord, users: landlordUser } : null;

    // Get tenant assignments
    const { data: tenantAssignments } = await supabase
      .from('tenant_room_assignments')
      .select('tenant_id')
      .eq('room_id', id);

    if (tenantAssignments && tenantAssignments.length > 0) {
      const tenantIds = tenantAssignments.map(ta => ta.tenant_id);
      
      // Get tenant data
      const { data: tenants } = await supabase
        .from('tenants')
        .select('tenant_id, occupation, move_in_date')
        .in('tenant_id', tenantIds);

      // Get tenant user data
      const { data: tenantUsers } = await supabase
        .from('users')
        .select('user_id, name, email, contact_no')
        .in('user_id', tenantIds);

      // Merge tenant data
      room.tenants = (tenants || []).map(tenant => {
        const user = tenantUsers?.find(u => u.user_id === tenant.tenant_id);
        return {
          ...tenant,
          users: user
        };
      });
    } else {
      room.tenants = [];
    }

    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new room (landlord only)
// @route   POST /api/rooms
const createRoom = async (req, res, next) => {
  try {
    const { room_number, rent_amount } = req.body;

    if (!room_number || !rent_amount) {
      throw new ApiError('room_number and rent_amount are required', 400);
    }

    const { data: room, error } = await supabase
      .from('rooms')
      .insert([{
        room_number,
        rent_amount: parseFloat(rent_amount),
        landlord_id: req.user.user_id
      }])
      .select()
      .single();

    if (error) throw new ApiError('Error creating room: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Room created successfully', data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { room_number, rent_amount } = req.body;

    // Verify room belongs to this landlord
    const { data: existing } = await supabase
      .from('rooms')
      .select('room_id, landlord_id')
      .eq('room_id', id)
      .single();

    if (!existing) throw new ApiError('Room not found', 404);
    if (existing.landlord_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const updateData = {};
    if (room_number !== undefined) updateData.room_number = room_number;
    if (rent_amount !== undefined) updateData.rent_amount = parseFloat(rent_amount);

    const { data: room, error } = await supabase
      .from('rooms')
      .update(updateData)
      .eq('room_id', id)
      .select()
      .single();

    if (error) throw new ApiError('Error updating room: ' + error.message, 500);

    res.json({ success: true, message: 'Room updated successfully', data: room });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: existing } = await supabase
      .from('rooms')
      .select('room_id, landlord_id')
      .eq('room_id', id)
      .single();

    if (!existing) throw new ApiError('Room not found', 404);
    if (existing.landlord_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const { error } = await supabase.from('rooms').delete().eq('room_id', id);
    if (error) throw new ApiError('Error deleting room: ' + error.message, 500);

    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get rooms by landlord (my listings)
// @route   GET /api/rooms/my-listings
const getMyListings = async (req, res, next) => {
  try {
    const { data: rooms, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('landlord_id', req.user.user_id)
      .order('room_id', { ascending: true });

    if (error) throw new ApiError('Error fetching listings: ' + error.message, 500);

    if (!rooms || rooms.length === 0) {
      return res.json({ success: true, count: 0, data: [] });
    }

    const roomIds = rooms.map((r) => r.room_id);
    const { data: assignments, error: assignmentError } = await supabase
      .from('tenant_room_assignments')
      .select('tenant_id, room_id')
      .in('room_id', roomIds);

    if (assignmentError) throw new ApiError('Error fetching listing assignments: ' + assignmentError.message, 500);

    const tenantIds = [...new Set((assignments || []).map((a) => a.tenant_id))];

    let tenantProfiles = [];
    let users = [];

    if (tenantIds.length > 0) {
      const [{ data: tenantData, error: tenantError }, { data: userData, error: userError }] = await Promise.all([
        supabase
          .from('tenants')
          .select('tenant_id, occupation, move_in_date')
          .in('tenant_id', tenantIds),
        supabase
          .from('users')
          .select('user_id, name, email, contact_no')
          .in('user_id', tenantIds)
      ]);

      if (tenantError) throw new ApiError('Error fetching tenants: ' + tenantError.message, 500);
      if (userError) throw new ApiError('Error fetching users: ' + userError.message, 500);

      tenantProfiles = tenantData || [];
      users = userData || [];
    }

    const tenantById = new Map(tenantProfiles.map((t) => [t.tenant_id, t]));
    const userById = new Map(users.map((u) => [u.user_id, u]));

    const data = rooms.map((room) => {
      const roomAssignments = (assignments || [])
        .filter((a) => a.room_id === room.room_id)
        .map((a) => ({
          tenant_id: a.tenant_id,
          room_id: a.room_id,
          tenants: {
            ...(tenantById.get(a.tenant_id) || {}),
            users: userById.get(a.tenant_id) || null
          }
        }));

      return {
        ...room,
        tenant_room_assignments: roomAssignments
      };
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom, getMyListings };
