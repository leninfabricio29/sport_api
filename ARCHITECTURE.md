# 📋 Project Specification & Architecture

## System Overview

This is a complete backend system for a Sports Field Reservation Platform built with:
- **Node.js + TypeScript** for type-safe development
- **Express.js** for RESTful API
- **MongoDB + Mongoose** for data persistence
- **JWT** for authentication
- **Cloudinary** for image storage
- **Firebase Admin SDK** for push notifications
- **Multer** for file upload handling

## 🏗️ Architecture Layers

### 1. Controllers Layer
**Location**: `src/controllers/`

Handles HTTP requests and responses:
- Request validation
- Calling appropriate services
- Response formatting
- Error handling

Example: `authController.ts` handles `/api/auth/register` and `/api/auth/login`

### 2. Services Layer
**Location**: `src/services/`

Contains business logic:
- User authentication and profile management
- Business CRUD operations
- Field management
- Reservation workflow
- Notification sending

Each service is independent and testable.

### 3. Models Layer
**Location**: `src/models/`

Mongoose schemas with TypeScript interfaces:
- **User**: Stores user credentials and roles
- **Business**: Sports complex information
- **Field**: Individual courts/fields within a business
- **Schedule**: Time slots for each field
- **Reservation**: Booking records

### 4. Middleware Layer
**Location**: `src/middlewares/`

Cross-cutting concerns:
- **auth.ts**: JWT verification, role-based authorization
- **validation.ts**: Input validation rules
- **errorHandler.ts**: Global exception handling

### 5. Routes Layer
**Location**: `src/routes/`

URL routing:
- Auth routes
- User routes
- Business routes
- Field routes
- Schedule routes
- Reservation routes

### 6. Configuration Layer
**Location**: `src/config/`

External service setup:
- MongoDB connection
- Cloudinary initialization
- Firebase setup
- Multer configuration
- Environment variables

### 7. Utilities Layer
**Location**: `src/utils/`

Helper functions:
- JWT token generation/verification
- Cloudinary upload/delete
- Unique code generation
- Error classes

## 🔐 Authentication Flow

```
User Registration/Login
        ↓
Hash password with bcryptjs (10 rounds)
        ↓
Generate JWT token (valid for 7 days)
        ↓
Return token + user data
        ↓
Client stores token locally
        ↓
Include token in Authorization header for protected routes
        ↓
Middleware verifies JWT & extracts user info
        ↓
Request proceeds with user context
```

## 📸 Image Upload Flow

```
Client uploads multiple files via multipart/form-data
        ↓
Multer middleware intercepts and stores in memory (buffer)
        ↓
Route handler receives file buffers
        ↓
Service passes buffer to Cloudinary upload function
        ↓
Cloudinary returns secure_url & public_id
        ↓
Store URLs in MongoDB
        ↓
Serve URLs to clients
        ↓
On delete: Call Cloudinary destroy API + update DB
```

## 📅 Reservation Lifecycle

```
1. CLIENT CREATES RESERVATION
   - Provide: field, date, time, payment proof image
   - Generate: unique 6-digit numeric code
   - Status: PENDING
   - Upload payment image to Cloudinary

2. ADMIN REVIEWS RESERVATION
   Options A: Confirm → Status: CONFIRMED
   Options B: Reject → Status: REJECTED
   Send notification via Firebase

3. ON RESERVATION DATE
   - Client arrives with reservation code
   - Admin validates code via API
   - Status changes to: COMPLETED

4. CLIENT CAN CANCEL
   - Only if status is PENDING or CONFIRMED
   - Status becomes: CANCELLED
```

## 🔑 Key Design Patterns

### 1. Service Pattern
Each domain has a dedicated service class:
```typescript
class AuthService {
  static async register(data) { ... }
  static async login(data) { ... }
}
```

### 2. Error Handling Pattern
Custom error class with status codes:
```typescript
throw new AppError(400, 'Invalid input');
```

### 3. Async Handler Pattern
Wraps async/await to catch errors:
```typescript
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

### 4. DTO (Data Transfer Object) Pattern
Type-safe data structures:
```typescript
interface RegisterDTO {
  name: string;
  email: string;
  password: string;
}
```

## 🗄️ Database Schema Relationships

```
User (owner)
  ↓
  ├── Business (1-to-many)
  │     ↓
  │     ├── Field (1-to-many)
  │     │     ↓
  │     │     └── Schedule (1-to-many)
  │     │
  │     └── Reservation (1-to-many)
  │
  └── Reservation (client) (1-to-many)
```

## 🔄 API Request/Response Pattern

### Request Structure
```
[METHOD] /api/resource
Authorization: Bearer <token>
Content-Type: application/json

{
  "field": "value",
  ...
}
```

### Response Structure
```json
{
  "success": true/false,
  "message": "Description",
  "data": {} or []
}

// Error Response
{
  "success": false,
  "message": "Error description"
}
```

## 🛡️ Security Implementations

### Password Security
- Hashed with bcryptjs (10 salt rounds)
- Never returned in API responses
- Changed only after verifying current password

### JWT Security
- 7-day expiration
- Extracted from Authorization header
- Verified before route access
- Contains minimal info (id, role)

### Image Security
- No local file storage (memory only)
- Cloudinary handles security
- Public IDs tracked for deletion

### Input Validation
- Express-validator rules on all endpoints
- Server-side validation (client-side can be bypassed)
- Type checking with TypeScript

### Role-Based Access Control
```typescript
authorize('ADMIN')  // Only admins
authorize('CLIENT') // Only clients
authorize('ADMIN', 'CLIENT') // Both
```

## 📊 Scalability Features

### 1. Database Indexing
- User email is unique
- Reservation codes are unique
- Fields indexed by business_id

### 2. Pagination
- All list endpoints support page/limit
- Prevents loading entire collections

### 3. Populate/Aggregation
- Mongoose populate for relationship loading
- Explicit field selection to reduce data transfer

### 4. Error Handling
- Graceful error handling
- Meaningful error messages
- Proper HTTP status codes

### 5. Environment Configuration
- All sensitive data in .env
- Different configs per environment
- No hardcoded credentials

## 🚀 Deployment Checklist

- [ ] Run `npm run build`
- [ ] Set all environment variables
- [ ] Test critical endpoints
- [ ] Configure CORS origin
- [ ] Set `NODE_ENV=production`
- [ ] Enable rate limiting (for production)
- [ ] Set up monitoring/logging
- [ ] Configure SSL/HTTPS
- [ ] Database backups
- [ ] CDN for static assets

## 📦 Performance Optimization

1. **Query Optimization**
   - Use `.select()` to limit fields
   - Use `.populate()` selectively
   - Add database indexes

2. **Image Optimization**
   - Cloudinary handles compression
   - Memory storage prevents disk I/O

3. **API Efficiency**
   - Pagination for large datasets
   - Field selection
   - Response compression (gzip)

## 🧪 Testing Recommendations

### Unit Tests
- Service layer methods
- Utility functions
- Error handling

### Integration Tests
- Auth flow
- Reservation creation
- Business management

### E2E Tests
- Full user journey
- Multiple role workflows

## 📝 Code Quality Standards

- **TypeScript**: Strict mode enabled
- **Naming**: camelCase for variables, PascalCase for classes
- **Comments**: JSDoc for public methods
- **Error Handling**: Try-catch or middleware
- **Async/Await**: No callback hell

## 🔧 Common Maintenance Tasks

### Add New Endpoint
1. Create controller method
2. Create service method
3. Create route
4. Add validation

### Add New Field to Model
1. Update Mongoose schema
2. Update TypeScript interface
3. Update DTOs
4. Update validation

### Fix Bug
1. Write test that reproduces bug
2. Fix the issue
3. Verify test passes
4. Check for similar issues

## 📞 API Rate Limiting (Future Enhancement)

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## 💾 Backup Strategy

1. MongoDB automated backups (Atlas)
2. Cloudinary images are permanent
3. Reservation data is critical

## 🔍 Monitoring & Logging

Implement:
- Request logging
- Error tracking (Sentry)
- Performance monitoring
- Database query analysis

---

This architecture ensures:
✅ Clean separation of concerns
✅ Easy testing and maintenance
✅ Scalable and extensible
✅ Type-safe with TypeScript
✅ Production-ready
