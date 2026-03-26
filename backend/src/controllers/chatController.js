const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get chat messages for user
// @route   GET /api/chat
const getMessages = async (req, res, next) => {
  try {
    const { other_user_id } = req.query;

    let query = supabase
      .from('chat_messages')
      .select(`
        *,
        sender:sender_id ( user_id, name, email ),
        receiver:receiver_id ( user_id, name, email )
      `)
      .order('created_at', { ascending: true });

    if (other_user_id) {
      // Get conversation between two users
      query = query.or(
        `and(sender_id.eq.${req.user.user_id},receiver_id.eq.${other_user_id}),and(sender_id.eq.${other_user_id},receiver_id.eq.${req.user.user_id})`
      );
    } else {
      // Get all messages involving this user
      query = query.or(`sender_id.eq.${req.user.user_id},receiver_id.eq.${req.user.user_id}`);
    }

    const { data, error } = await query;
    if (error) throw new ApiError('Error fetching messages: ' + error.message, 500);

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Send a chat message
// @route   POST /api/chat
const sendMessage = async (req, res, next) => {
  try {
    const { receiver_id, msg_content } = req.body;

    if (!receiver_id || !msg_content) {
      throw new ApiError('receiver_id and msg_content are required', 400);
    }

    if (receiver_id === req.user.user_id) {
      throw new ApiError('Cannot send message to yourself', 400);
    }

    const { data, error } = await supabase
      .from('chat_messages')
      .insert([{
        sender_id: req.user.user_id,
        receiver_id,
        msg_content
      }])
      .select()
      .single();

    if (error) throw new ApiError('Error sending message: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Message sent', data });
  } catch (error) {
    next(error);
  }
};

// @desc    Get conversation list (unique users this user has chatted with)
// @route   GET /api/chat/conversations
const getConversations = async (req, res, next) => {
  try {
    // Get all messages involving this user
    const { data: messages, error } = await supabase
      .from('chat_messages')
      .select('sender_id, receiver_id, msg_content, created_at')
      .or(`sender_id.eq.${req.user.user_id},receiver_id.eq.${req.user.user_id}`)
      .order('created_at', { ascending: false });

    if (error) throw new ApiError('Error fetching conversations: ' + error.message, 500);

    // Extract unique user IDs
    const userIds = new Set();
    messages.forEach(msg => {
      if (msg.sender_id !== req.user.user_id) userIds.add(msg.sender_id);
      if (msg.receiver_id !== req.user.user_id) userIds.add(msg.receiver_id);
    });

    // Get user details
    const { data: users } = await supabase
      .from('users')
      .select('user_id, name, email')
      .in('user_id', [...userIds]);

    // Build conversation list with last message
    const conversations = (users || []).map(user => {
      const lastMsg = messages.find(
        m => m.sender_id === user.user_id || m.receiver_id === user.user_id
      );
      return { user, lastMessage: lastMsg };
    });

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMessages, sendMessage, getConversations };
