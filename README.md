# 🏟️ Sports Field Reservation Platform - Backend API

A complete, scalable Node.js + TypeScript backend system for a sports field reservation platform with advanced features including image management, JWT authentication, and real-time notifications.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (ADMIN, CLIENT)
- Secure password hashing with bcryptjs
- Protected routes with middleware

### Business Management
- Admin can register sports complexes
- Multiple fields per business
- Configurable schedules with time slots
- Image management (max 3 images per business) with Cloudinary

### Reservation System
- Clients can browse and reserve fields
- Unique numeric reservation codes
- Payment proof image upload
- Admin approval/rejection workflow
- Reservation validation on-site using numeric code

### Image Management
- Multer with memory storage (no local files)
- Cloudinary integration for image storage
- Automatic image deletion
- Support for multiple formats

### Notifications
- Firebase Admin SDK integration
- Real-time push notifications
- Event-based triggers (reservation created, confirmed, rejected)

### Database
- MongoDB with Mongoose ODM
- Optimized schema design
- Data validation and relationships

## 📦 Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (json-web-token)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer
- **Image Storage**: Cloudinary
- **Notifications**: Firebase Admin SDK
- **Validation**: express-validator
- **CORS**: cors middleware

## 📋 Prerequisites

- Node.js (v16+)
- MongoDB (local or cloud)
- Cloudinary account
- Firebase project
- npm or yarn

## 🔧 Installation

### 1. Clone the repository
```bash
cd sport_api
npm install
```

### 2. Configure environment variables

Create a `.env` file in the root directory:

```env
# Database
MONGO_URI=mongodb://localhost:27017/sport_api

# JWT
JWT_SECRET=your_super_secret_key_here_minimum_32_characters

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Firebase
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=your_private_key_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_CLIENT_ID=your_client_id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_CERT_URL=your_cert_url

# Server
PORT=3000
NODE_ENV=development
```

### 3. Set up Cloudinary

1. Sign up at [Cloudinary](https://cloudinary.com)
2. Get your Cloud Name, API Key, and API Secret
3. Add them to `.env`

### 4. Set up Firebase

1. Create a Firebase project at [Firebase Console](https://firebase.google.com)
2. Generate a private key (Service Account)
3. Download the JSON file and extract the values
4. Add them to `.env`

### 5. Build and run

```bash
# Development mode
npm run dev

# Build TypeScript
npm run build

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register
```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123",
  "role": "CLIENT"  // or "ADMIN"
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: { token, user }
```

### User Profile Endpoints

All profile endpoints require: `Authorization: Bearer <token>`

#### Get Profile
```
GET /profile
```

#### Update Profile
```
PUT /profile
{
  "name": "Updated Name",
  "phone": "+1-555-0123"
}
```

#### Change Password
```
POST /profile/change-password
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123",
  "confirmPassword": "newpass123"
}
```

### Business Endpoints

#### Create Business (Admin only)
```
POST /businesses
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

{
  "name": "Soccer Complex",
  "description": "Professional soccer fields",
  "location[latitude]": "40.7128",
  "location[longitude]": "-74.0060",
  "location[address]": "123 Main St",
  "phone": "+1-555-0123",
  "email": "contact@complex.com",
  "images": [file1, file2, file3]  // max 3
}
```

#### Get All Businesses (Public)
```
GET /businesses?page=1&limit=10
```

#### Get Business Detail (Public)
```
GET /businesses/{id}
```

#### Get Admin's Businesses (Admin only)
```
GET /businesses/admin/my-businesses
Authorization: Bearer <admin_token>
```

#### Update Business (Admin only)
```
PUT /businesses/{id}
Authorization: Bearer <admin_token>
```

#### Delete Business (Admin only)
```
DELETE /businesses/{id}
Authorization: Bearer <admin_token>
```

### Field Endpoints

#### Create Field (Admin only)
```
POST /fields
Authorization: Bearer <admin_token>

{
  "businessId": "...",
  "name": "Field A",
  "type": "soccer",
  "capacity": 22,
  "pricePerHour": 50
}
```

#### Get Fields by Business (Public)
```
GET /fields?businessId=...
```

#### Get Field Detail (Public)
```
GET /fields/{id}
```

#### Update/Delete Field (Admin only)
```
PUT /fields/{id}
DELETE /fields/{id}
Authorization: Bearer <admin_token>
```

### Schedule Endpoints

#### Create Schedule (Admin only)
```
POST /schedules
Authorization: Bearer <admin_token>

{
  "fieldId": "...",
  "dayOfWeek": 1,
  "timeSlots": [
    {
      "startTime": "08:00",
      "endTime": "09:00",
      "available": true
    }
  ]
}
```

#### Get Schedules by Field (Public)
```
GET /schedules?fieldId=...
```

### Reservation Endpoints

#### Create Reservation (Client only)
```
POST /reservations
Authorization: Bearer <client_token>
Content-Type: multipart/form-data

{
  "businessId": "...",
  "fieldId": "...",
  "reservationDate": "2024-12-15",
  "startTime": "10:00",
  "endTime": "11:00",
  "notes": "Optional notes",
  "image": payment_proof_file
}
```

#### Get Reservations
```
GET /reservations?page=1&limit=10
Authorization: Bearer <token>
// Clients see only their reservations
// Admins see reservations for their businesses
```

#### Confirm Reservation (Admin only)
```
PATCH /reservations/{id}/confirm
Authorization: Bearer <admin_token>
```

#### Reject Reservation (Admin only)
```
PATCH /reservations/{id}/reject
Authorization: Bearer <admin_token>
```

#### Validate Reservation by Code (Admin only)
```
POST /reservations/validate-code
Authorization: Bearer <admin_token>

{
  "code": 123456
}
```

#### Cancel Reservation (Client only)
```
PATCH /reservations/{id}/cancel
Authorization: Bearer <client_token>
```

## 📊 Data Models

### User
```typescript
{
  _id: ObjectId,
  name: string,
  email: string,
  password: string (hashed),
  role: "ADMIN" | "CLIENT",
  phone?: string,
  createdAt: Date,
  updatedAt: Date
}
```

### Business
```typescript
{
  _id: ObjectId,
  name: string,
  description: string,
  owner: ObjectId (User),
  location: {
    latitude: number,
    longitude: number,
    address: string
  },
  images: [{
    secure_url: string,
    public_id: string
  }],
  phone: string,
  email: string,
  createdAt: Date,
  updatedAt: Date
}
```

### Field
```typescript
{
  _id: ObjectId,
  business: ObjectId,
  name: string,
  type: "soccer" | "futsal" | "tennis" | "basketball" | "volleyball",
  capacity: number,
  pricePerHour: number,
  createdAt: Date,
  updatedAt: Date
}
```

### Reservation
```typescript
{
  _id: ObjectId,
  client: ObjectId (User),
  business: ObjectId,
  field: ObjectId,
  reservationDate: Date,
  startTime: string (HH:mm),
  endTime: string (HH:mm),
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "COMPLETED" | "CANCELLED",
  reservationCode: number (unique),
  paymentProof: {
    secure_url: string,
    public_id: string
  },
  notes?: string,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing with Postman

1. Import the provided `Postman_Collection.json`
2. Set up environment variables in Postman:
   - `base_url`: http://localhost:3000
   - `token`: (auto-populated on login)
   - `adminToken`: (auto-populated on admin login)
3. Follow the test flow in the collection

## 📂 Project Structure

```
src/
├── config/
│   ├── environment.ts      # Environment variables
│   ├── database.ts         # MongoDB connection
│   ├── cloudinary.ts       # Cloudinary setup
│   ├── firebase.ts         # Firebase setup
│   └── multer.ts          # Multer configuration
├── models/
│   ├── User.ts
│   ├── Business.ts
│   ├── Field.ts
│   ├── Schedule.ts
│   └── Reservation.ts
├── services/
│   ├── authService.ts
│   ├── userService.ts
│   ├── businessService.ts
│   ├── fieldService.ts
│   ├── scheduleService.ts
│   ├── reservationService.ts
│   └── notificationService.ts
├── controllers/
│   ├── authController.ts
│   ├── userController.ts
│   ├── businessController.ts
│   ├── fieldController.ts
│   ├── scheduleController.ts
│   └── reservationController.ts
├── routes/
│   ├── authRoutes.ts
│   ├── userRoutes.ts
│   ├── businessRoutes.ts
│   ├── fieldRoutes.ts
│   ├── scheduleRoutes.ts
│   └── reservationRoutes.ts
├── middlewares/
│   ├── auth.ts            # JWT & role-based auth
│   ├── errorHandler.ts    # Global error handler
│   └── validation.ts      # Input validation
├── utils/
│   ├── cloudinary.ts      # Cloudinary utilities
│   ├── jwt.ts            # JWT utilities
│   ├── reservationCode.ts # Code generation
│   └── errors.ts         # Error classes
└── index.ts              # App entry point
```

## 🔐 Security Features

- ✅ JWT token-based authentication
- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ Role-based authorization middleware
- ✅ Input validation with express-validator
- ✅ CORS enabled
- ✅ Error handling and logging
- ✅ Environment variables for sensitive data
- ✅ Unique numeric codes for reservations
- ✅ Cloudinary API credentials protected

## 🚨 Error Handling

The API includes comprehensive error handling:

- Validation errors (400)
- Authentication errors (401)
- Authorization errors (403)
- Not found errors (404)
- Server errors (500)

All errors return consistent JSON responses:
```json
{
  "success": false,
  "message": "Error message"
}
```

## 📝 Environment Setup Guide

### Cloudinary Setup
1. Go to [Cloudinary Dashboard](https://cloudinary.com/console)
2. Copy Cloud Name, API Key, and API Secret
3. Add to `.env`

### Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Go to Project Settings → Service Accounts
4. Click "Generate new private key"
5. Copy the JSON values to `.env`

### MongoDB Setup (Local)
```bash
# Windows
mongod

# macOS/Linux
brew services start mongodb-community

# Cloud (Atlas)
# Use connection string in MONGO_URI
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Cloud
The project is ready for deployment to:
- Heroku
- AWS
- Digital Ocean
- Railway
- Render
- Vercel

Set environment variables in your hosting platform's dashboard.

## 📞 Support & Documentation

- [Express.js Docs](https://expressjs.com)
- [Mongoose Docs](https://mongoosejs.com)
- [JWT Docs](https://jwt.io)
- [Cloudinary Docs](https://cloudinary.com/documentation)
- [Firebase Docs](https://firebase.google.com/docs)

## 📄 License

ISC

---

Built with ❤️ for sports enthusiasts
