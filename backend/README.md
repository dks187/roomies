# Roomies Backend API

Node.js + Express backend for the Roomies application with Supabase (PostgreSQL) database.

## Prerequisites

- Node.js (v14 or higher)
- A Supabase project (free tier works fine)

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Supabase Database

#### Step 1: Create tables in Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `database/schema.sql`
4. Click **Run** to create all tables

#### Step 2: Disable Row Level Security (for development)

In the SQL Editor, run:
```sql
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE saved_rooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE room_tenants DISABLE ROW LEVEL SECURITY;
```

#### Step 3: Configure Environment Variables

Update `.env` with your Supabase credentials:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here

JWT_SECRET=your-secret-key-here
JWT_EXPIRE=30d

PORT=5000
```

Find your credentials in: **Supabase Dashboard → Project Settings → API**

### 3. Start the Server

```bash
npm run dev
```

Visit: http://localhost:5000/ — you should see `{ "message": "Roomies API is running!" }`

### 4. Test Database

Visit: http://localhost:5000/api/test-db

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/signup` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/profile` | Get profile | Yes |
| PUT | `/api/users/profile` | Update profile | Yes |
| PUT | `/api/users/password` | Change password | Yes |

### Rooms
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/rooms` | List rooms (filterable) | No |
| GET | `/api/rooms/:id` | Get room details | No |
| GET | `/api/rooms/owner/my-listings` | Owner's listings | Owner |
| POST | `/api/rooms` | Create room | Owner |
| PUT | `/api/rooms/:id` | Update room | Owner |
| DELETE | `/api/rooms/:id` | Delete room | Owner |

### Saved Rooms
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/saved-rooms` | Get saved rooms | Yes |
| POST | `/api/saved-rooms` | Save a room | Yes |
| DELETE | `/api/saved-rooms/:roomId` | Unsave a room | Yes |

### Payments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/payments` | Get tenant payments | Yes |
| GET | `/api/payments/owner` | Get owner payments | Owner |
| GET | `/api/payments/:id` | Get payment detail | Yes |
| POST | `/api/payments` | Create payment | Yes |
| PUT | `/api/payments/:id` | Update payment | Yes |

### Maintenance
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/maintenance` | List requests | Yes |
| GET | `/api/maintenance/:id` | Get request | Yes |
| POST | `/api/maintenance` | Create request | Yes |
| PUT | `/api/maintenance/:id` | Update request | Yes |

### Tenants (Owner only)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/tenants` | Get all tenants | Owner |
| POST | `/api/tenants` | Add tenant | Owner |
| DELETE | `/api/tenants/:id` | End lease | Owner |

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

Get a token by calling `/api/auth/signup` or `/api/auth/login`.

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── db.js                    # Supabase client
│   ├── controllers/
│   │   ├── authController.js        # Signup/Login
│   │   ├── userController.js        # Profile CRUD
│   │   ├── roomController.js        # Room CRUD + filters
│   │   ├── savedRoomController.js   # Save/unsave rooms
│   │   ├── paymentController.js     # Payment tracking
│   │   ├── maintenanceController.js # Maintenance requests
│   │   └── tenantController.js      # Tenant management
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── roomRoutes.js
│   │   ├── savedRoomRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── maintenanceRoutes.js
│   │   └── tenantRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verify + role check
│   │   └── errorHandler.js          # Global error handler
│   └── server.js                    # Express app entry
├── database/
│   └── schema.sql                   # Supabase schema
├── .env
├── .gitignore
└── package.json
```
