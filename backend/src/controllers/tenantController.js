const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get all tenants for landlord's rooms
// @route   GET /api/tenants
const getTenants = async (req, res, next) => {
  try {
    // Get landlord's room IDs
    const { data: rooms } = await supabase
      .from('rooms')
      .select('room_id')
      .eq('landlord_id', req.user.user_id);

    const roomIds = rooms ? rooms.map(r => r.room_id) : [];
    if (roomIds.length === 0) return res.json({ success: true, count: 0, data: [] });

    const { data: assignments, error } = await supabase
      .from('tenant_room_assignments')
      .select('tenant_id, room_id')
      .in('room_id', roomIds);

    if (error) throw new ApiError('Error fetching tenants: ' + error.message, 500);

    const tenantIds = [...new Set((assignments || []).map(a => a.tenant_id))];
    const uniqueRoomIds = [...new Set((assignments || []).map(a => a.room_id))];

    const [{ data: tenantProfiles, error: tenantError }, { data: roomProfiles, error: roomError }] = await Promise.all([
      supabase
        .from('tenants')
        .select('tenant_id, occupation, move_in_date')
        .in('tenant_id', tenantIds),
      supabase
        .from('rooms')
        .select('room_id, room_number, rent_amount')
        .in('room_id', uniqueRoomIds)
    ]);

    if (tenantError) throw new ApiError('Error fetching tenant profiles: ' + tenantError.message, 500);
    if (roomError) throw new ApiError('Error fetching room profiles: ' + roomError.message, 500);

    const { data: users, error: userError } = await supabase
      .from('users')
      .select('user_id, name, email, contact_no')
      .in('user_id', tenantIds);

    if (userError) throw new ApiError('Error fetching users: ' + userError.message, 500);

    const tenantById = new Map((tenantProfiles || []).map(t => [t.tenant_id, t]));
    const roomById = new Map((roomProfiles || []).map(r => [r.room_id, r]));
    const userById = new Map((users || []).map(u => [u.user_id, u]));

    const data = (assignments || []).map((a) => {
      const tenant = tenantById.get(a.tenant_id) || {};
      return {
        tenant_id: a.tenant_id,
        room_id: a.room_id,
        rooms: roomById.get(a.room_id) || null,
        tenants: {
          ...tenant,
          users: userById.get(a.tenant_id) || null
        }
      };
    });

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign a tenant to a room
// @route   POST /api/tenants
const addTenant = async (req, res, next) => {
  try {
    const { tenant_id, room_id } = req.body;

    if (!tenant_id || !room_id) throw new ApiError('tenant_id and room_id are required', 400);

    // Verify room belongs to this landlord
    const { data: room } = await supabase
      .from('rooms')
      .select('room_id, landlord_id')
      .eq('room_id', room_id)
      .single();

    if (!room) throw new ApiError('Room not found', 404);
    if (room.landlord_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const { data: assignment, error } = await supabase
      .from('tenant_room_assignments')
      .insert([{ tenant_id, room_id }])
      .select()
      .single();

    if (error) throw new ApiError('Error assigning tenant: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Tenant assigned to room', data: assignment });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove tenant from room
// @route   DELETE /api/tenants/:tenantId/room/:roomId
const removeTenant = async (req, res, next) => {
  try {
    const { tenantId, roomId } = req.params;

    // Verify room belongs to this landlord
    const { data: room } = await supabase
      .from('rooms')
      .select('room_id, landlord_id')
      .eq('room_id', roomId)
      .single();

    if (!room) throw new ApiError('Room not found', 404);
    if (room.landlord_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const { error } = await supabase
      .from('tenant_room_assignments')
      .delete()
      .eq('tenant_id', tenantId)
      .eq('room_id', roomId);

    if (error) throw new ApiError('Error removing tenant: ' + error.message, 500);

    res.json({ success: true, message: 'Tenant removed from room' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTenants, addTenant, removeTenant };
