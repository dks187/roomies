const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Supabase client
const supabase = require('./config/db');

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Roomies API is running!' });
});

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    const { data, error } = await supabase.from('users').select('user_id').limit(1);
    if (error) throw error;
    res.json({ success: true, message: 'Database connected successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Database connection failed', error: error.message });
  }
});

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const roomRoutes = require('./routes/roomRoutes');
const savedRoomRoutes = require('./routes/savedRoomRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const tenantRoutes = require('./routes/tenantRoutes');
const choreRoutes = require('./routes/choreRoutes');
const chatRoutes = require('./routes/chatRoutes');
const documentRoutes = require('./routes/documentRoutes');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/saved-rooms', savedRoomRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/chores', choreRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/documents', documentRoutes);

// Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('');
  console.log('API Endpoints:');
  console.log('  Auth:        POST /api/auth/signup, POST /api/auth/login');
  console.log('  Users:       GET|PUT /api/users/profile, PUT /api/users/password');
  console.log('  Rooms:       GET /api/rooms, GET /api/rooms/:id, POST|PUT|DELETE /api/rooms');
  console.log('  Saved:       GET|POST /api/saved-rooms, DELETE /api/saved-rooms/:roomId');
  console.log('  Maintenance: GET|POST /api/maintenance, GET|PUT /api/maintenance/:id');
  console.log('  Tenants:     GET|POST /api/tenants, DELETE /api/tenants/:tid/room/:rid');
  console.log('  Chores:      GET|POST /api/chores, PUT /api/chores/:id, POST /api/chores/swap');
  console.log('  Chat:        GET|POST /api/chat, GET /api/chat/conversations');
  console.log('  Documents:   GET|POST /api/documents, DELETE /api/documents/:id');
});