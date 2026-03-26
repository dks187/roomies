const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get user's saved rooms
// @route   GET /api/saved-rooms
const getSavedRooms = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('saved_rooms')
      .select(`
        id, saved_at,
        rooms ( room_id, room_number, rent_amount,
          landlords ( landlord_id, city, street, users ( name, email, contact_no ) )
        )
      `)
      .eq('user_id', req.user.user_id)
      .order('saved_at', { ascending: false });

    if (error) throw new ApiError('Error fetching saved rooms: ' + error.message, 500);

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Save a room
// @route   POST /api/saved-rooms
const saveRoom = async (req, res, next) => {
  try {
    const { room_id } = req.body;
    if (!room_id) throw new ApiError('room_id is required', 400);

    const { data: existing } = await supabase
      .from('saved_rooms')
      .select('id')
      .eq('user_id', req.user.user_id)
      .eq('room_id', room_id)
      .single();

    if (existing) throw new ApiError('Room already saved', 400);

    const { data, error } = await supabase
      .from('saved_rooms')
      .insert([{ user_id: req.user.user_id, room_id }])
      .select()
      .single();

    if (error) throw new ApiError('Error saving room: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Room saved', data });
  } catch (error) {
    next(error);
  }
};

// @desc    Unsave a room
// @route   DELETE /api/saved-rooms/:roomId
const unsaveRoom = async (req, res, next) => {
  try {
    const { error } = await supabase
      .from('saved_rooms')
      .delete()
      .eq('user_id', req.user.user_id)
      .eq('room_id', req.params.roomId);

    if (error) throw new ApiError('Error removing saved room: ' + error.message, 500);

    res.json({ success: true, message: 'Room removed from saved list' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSavedRooms, saveRoom, unsaveRoom };
