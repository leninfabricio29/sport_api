# 🚀 Quick Start Guide

Follow these steps to get the Sports Field Reservation API running locally.

## 1️⃣ Prerequisites

- Node.js v16+ 
- MongoDB (local or cloud)
- Git

## 2️⃣ Clone and Install

```bash
cd sport_api
npm install
```

## 3️⃣ Setup MongoDB Locally (Optional)

If you want to use a local MongoDB:

```bash
# Using Docker Compose (recommended)
docker-compose up -d

# MongoDB will be available at: mongodb://localhost:27017
```

Or install MongoDB directly on your system.

## 4️⃣ Create Environment File

Create `.env` in the root directory:

```env
MONGO_URI=mongodb://localhost:27017/sport_api
JWT_SECRET=your_secret_key_min_32_chars_long_here_1234567890ab
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key  
CLOUDINARY_API_SECRET=your_api_secret
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=your_key_id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=your-email@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=...
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_CERT_URL=...
PORT=3000
NODE_ENV=development
```

## 5️⃣ Start Development Server

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected: localhost
🚀 Server running on port 3000
```

## 6️⃣ Test the API

### Option A: Using Postman
1. Import `Postman_Collection.json`
2. Set `base_url` to `http://localhost:3000`
3. Start testing!

### Option B: Using cURL
```bash
# Check health
curl http://localhost:3000/health

# Register user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

## 7️⃣ Project Structure Overview

```
src/
├── config/       → Database, Firebase, Cloudinary setup
├── models/       → MongoDB schemas
├── controllers/  → Request handlers
├── services/     → Business logic
├── routes/       → API endpoints
├── middlewares/  → Auth, validation, error handling
└── utils/        → Helper functions
```

## 8️⃣ Key Endpoints

### Auth
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Get JWT token

### Businesses (Admin)
- `POST /api/businesses` - Create business with images
- `GET /api/businesses` - List all businesses
- `GET /api/businesses/{id}` - Get details

### Reservations (Client)
- `POST /api/reservations` - Create reservation
- `GET /api/reservations` - Get user's reservations
- `PATCH /api/reservations/{id}/confirm` - Approve (Admin)

## 🔑 Getting Cloudinary Credentials

1. Sign up at https://cloudinary.com
2. Go to Dashboard
3. Copy:
   - Cloud Name
   - API Key
   - API Secret

## 🔑 Getting Firebase Credentials

1. Create project at https://firebase.google.com
2. Go to Project Settings → Service Accounts
3. Click "Generate New Private Key"
4. Extract values from JSON and add to `.env`

## ✅ Verify Installation

```bash
# Run health check
curl http://localhost:3000/health

# Response should be:
{
  "status": "ok",
  "message": "Sports Field Reservation API is running"
}
```

## 🛠️ Build and Production

```bash
# Build TypeScript to JavaScript
npm run build

# Run production build
npm start
```

## 📚 Full Documentation

See `README.md` for complete API documentation and features.

## ⚠️ Troubleshooting

**MongoDB Connection Failed**
- Ensure MongoDB is running: `docker-compose up -d`
- Check connection string in `.env`

**Port 3000 Already in Use**
```bash
# Change PORT in .env
PORT=3001
```

**TypeScript Errors**
```bash
# Rebuild
npm run build

# Clear cache
rm -rf dist/
npm run build
```

Enjoy! 🎉
