const supabase = require('../config/db');
const { ApiError } = require('../middleware/errorHandler');

// @desc    Get documents for user
// @route   GET /api/documents
const getDocuments = async (req, res, next) => {
  try {
    const { room_id } = req.query;

    let query = supabase
      .from('documents')
      .select(`
        *,
        users:user_id ( user_id, name, email ),
        rooms:room_id ( room_id, room_number )
      `)
      .eq('user_id', req.user.user_id)
      .order('upload_date', { ascending: false });

    if (room_id) query = query.eq('room_id', room_id);

    const { data, error } = await query;
    if (error) throw new ApiError('Error fetching documents: ' + error.message, 500);

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload document record
// @route   POST /api/documents
const createDocument = async (req, res, next) => {
  try {
    const { doc_type, room_id } = req.body;

    if (!doc_type) throw new ApiError('doc_type is required', 400);

    const { data, error } = await supabase
      .from('documents')
      .insert([{
        doc_type,
        upload_date: new Date().toISOString().split('T')[0],
        user_id: req.user.user_id,
        room_id: room_id || null
      }])
      .select()
      .single();

    if (error) throw new ApiError('Error creating document: ' + error.message, 500);

    res.status(201).json({ success: true, message: 'Document uploaded', data });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
const deleteDocument = async (req, res, next) => {
  try {
    const { data: doc } = await supabase
      .from('documents')
      .select('doc_id, user_id')
      .eq('doc_id', req.params.id)
      .single();

    if (!doc) throw new ApiError('Document not found', 404);
    if (doc.user_id !== req.user.user_id) throw new ApiError('Not authorized', 403);

    const { error } = await supabase.from('documents').delete().eq('doc_id', req.params.id);
    if (error) throw new ApiError('Error deleting document: ' + error.message, 500);

    res.json({ success: true, message: 'Document deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDocuments, createDocument, deleteDocument };
