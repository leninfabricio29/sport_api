# 📡 API Endpoints Reference

## Base URL
```
http://localhost:3000/api
```

---

## 🔐 Authentication Endpoints

### Register User
```
POST /auth/register
Content-Type: application/json

Request:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123",
  "role": "CLIENT" // or "ADMIN"
}

Response: 201 Created
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "CLIENT"
    },
    "token": "eyJhbGc..."
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

Request:
{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGc..."
  }
}
```

---

## 👤 User Profile Endpoints

### Get Profile
```
GET /profile
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "CLIENT",
    "phone": "+1-555-0123",
    "createdAt": "2024-04-08T10:00:00Z",
    "updatedAt": "2024-04-08T10:00:00Z"
  }
}
```

### Update Profile
```
PUT /profile
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "name": "John Updated",
  "phone": "+1-555-0123"
}

Response: 200 OK
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { ... }
}
```

### Change Password
```
POST /profile/change-password
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123",
  "confirmPassword": "newpass123"
}

Response: 200 OK
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

## 🏢 Business Endpoints

### Create Business (Admin)
```
POST /businesses
Authorization: Bearer <admin_token>
Content-Type: multipart/form-data

Form Data:
- name: "Soccer Complex"
- description: "Professional fields"
- location[latitude]: 40.7128
- location[longitude]: -74.0060
- location[address]: "123 Main St, NY"
- phone: "+1-555-0123"
- email: "contact@complex.com"
- images: [file1, file2, file3] (max 3)

Response: 201 Created
{
  "success": true,
  "message": "Business created successfully",
  "data": {
    "_id": "...",
    "name": "Soccer Complex",
    "owner": "...",
    "location": { ... },
    "images": [ ... ],
    "createdAt": "..."
  }
}
```

### Get All Businesses (Public)
```
GET /businesses?page=1&limit=10

Query Parameters:
- page: number (default: 1)
- limit: number (default: 10)

Response: 200 OK
{
  "success": true,
  "message": "Businesses retrieved successfully",
  "data": {
    "businesses": [ ... ],
    "pagination": {
      "total": 25,
      "page": 1,
      "pages": 3
    }
  }
}
```

### Get Business Detail (Public)
```
GET /businesses/:id

Response: 200 OK
{
  "success": true,
  "message": "Business retrieved successfully",
  "data": { ... }
}
```

### Get My Businesses (Admin)
```
GET /businesses/admin/my-businesses
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Businesses retrieved successfully",
  "data": [ ... ]
}
```

### Update Business (Admin)
```
PUT /businesses/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "name": "Updated Name",
  "description": "Updated description"
}

Response: 200 OK
{
  "success": true,
  "message": "Business updated successfully",
  "data": { ... }
}
```

### Delete Business Image (Admin)
```
DELETE /businesses/:id/images/:publicId
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Image deleted successfully",
  "data": { ... }
}
```

### Delete Business (Admin)
```
DELETE /businesses/:id
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Business deleted successfully"
}
```

---

## ⚽ Field Endpoints

### Create Field (Admin)
```
POST /fields
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "businessId": "...",
  "name": "Field A",
  "description": "Full size soccer",
  "type": "soccer",
  "capacity": 22,
  "pricePerHour": 50
}

Response: 201 Created
{
  "success": true,
  "message": "Field created successfully",
  "data": { ... }
}
```

### Get Fields by Business (Public)
```
GET /fields?businessId=...

Query Parameters:
- businessId: string (required)

Response: 200 OK
{
  "success": true,
  "message": "Fields retrieved successfully",
  "data": [ ... ]
}
```

### Get Field Detail (Public)
```
GET /fields/:id

Response: 200 OK
{
  "success": true,
  "message": "Field retrieved successfully",
  "data": { ... }
}
```

### Update Field (Admin)
```
PUT /fields/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "pricePerHour": 60
}

Response: 200 OK
{
  "success": true,
  "message": "Field updated successfully",
  "data": { ... }
}
```

### Delete Field (Admin)
```
DELETE /fields/:id
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Field deleted successfully"
}
```

---

## 📅 Schedule Endpoints

### Create Schedule (Admin)
```
POST /schedules
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "fieldId": "...",
  "dayOfWeek": 1,
  "timeSlots": [
    {
      "startTime": "08:00",
      "endTime": "09:00",
      "available": true
    },
    {
      "startTime": "09:00",
      "endTime": "10:00",
      "available": true
    }
  ]
}

Response: 201 Created
{
  "success": true,
  "message": "Schedule created successfully",
  "data": { ... }
}
```

### Get Schedules by Field (Public)
```
GET /schedules?fieldId=...

Response: 200 OK
{
  "success": true,
  "message": "Schedules retrieved successfully",
  "data": [ ... ]
}
```

### Get Schedule Detail (Public)
```
GET /schedules/:id

Response: 200 OK
{
  "success": true,
  "message": "Schedule retrieved successfully",
  "data": { ... }
}
```

### Update Schedule (Admin)
```
PUT /schedules/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "timeSlots": [ ... ]
}

Response: 200 OK
{
  "success": true,
  "message": "Schedule updated successfully",
  "data": { ... }
}
```

### Delete Schedule (Admin)
```
DELETE /schedules/:id
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Schedule deleted successfully"
}
```

---

## 📋 Reservation Endpoints

### Create Reservation (Client)
```
POST /reservations
Authorization: Bearer <client_token>
Content-Type: multipart/form-data

Form Data:
- businessId: "..."
- fieldId: "..."
- reservationDate: "2024-12-15"
- startTime: "10:00"
- endTime: "11:00"
- notes: "Optional notes"
- image: payment_proof_file

Response: 201 Created
{
  "success": true,
  "message": "Reservation created successfully",
  "data": {
    "_id": "...",
    "client": { ... },
    "business": "...",
    "field": "...",
    "reservationDate": "2024-12-15T00:00:00Z",
    "startTime": "10:00",
    "endTime": "11:00",
    "status": "PENDING",
    "reservationCode": 123456,
    "paymentProof": {
      "secure_url": "https://res.cloudinary.com/...",
      "public_id": "sport_api/..."
    },
    "createdAt": "..."
  }
}
```

### Get Reservations
```
GET /reservations?page=1&limit=10
Authorization: Bearer <token>

Query Parameters:
- page: number (default: 1)
- limit: number (default: 10)

Note: Clients see only their reservations
      Admins see reservations for their businesses

Response: 200 OK
{
  "success": true,
  "message": "Reservations retrieved successfully",
  "data": {
    "reservations": [ ... ],
    "pagination": { ... }
  }
}
```

### Get Reservation Detail
```
GET /reservations/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Reservation retrieved successfully",
  "data": { ... }
}
```

### Confirm Reservation (Admin)
```
PATCH /reservations/:id/confirm
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Reservation confirmed successfully",
  "data": {
    ...reservation,
    "status": "CONFIRMED"
  }
}
```

### Reject Reservation (Admin)
```
PATCH /reservations/:id/reject
Authorization: Bearer <admin_token>

Response: 200 OK
{
  "success": true,
  "message": "Reservation rejected successfully",
  "data": {
    ...reservation,
    "status": "REJECTED"
  }
}
```

### Validate Reservation by Code (Admin)
```
POST /reservations/validate-code
Authorization: Bearer <admin_token>
Content-Type: application/json

Request:
{
  "code": 123456
}

Response: 200 OK
{
  "success": true,
  "message": "Reservation validated successfully",
  "data": {
    ...reservation,
    "status": "COMPLETED"
  }
}
```

### Cancel Reservation (Client)
```
PATCH /reservations/:id/cancel
Authorization: Bearer <client_token>

Response: 200 OK
{
  "success": true,
  "message": "Reservation cancelled successfully",
  "data": {
    ...reservation,
    "status": "CANCELLED"
  }
}
```

---

## 🏥 Health Check

### Server Status
```
GET /health

Response: 200 OK
{
  "status": "ok",
  "message": "Sports Field Reservation API is running"
}
```

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Invalid input",
  "errors": [
    {
      "param": "email",
      "msg": "Please provide a valid email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "No authorization token provided"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions for this action"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 📊 HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Success |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - No token/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Server Error - Internal error |

---

## 🔑 Permission Matrix

| Endpoint | Public | Client | Admin |
|----------|--------|--------|-------|
| Register | ✅ | ✅ | ✅ |
| Login | ✅ | ✅ | ✅ |
| Get Profile | ❌ | ✅ | ✅ |
| Update Profile | ❌ | ✅ | ✅ |
| Get Businesses | ✅ | ✅ | ✅ |
| Create Business | ❌ | ❌ | ✅ |
| Get Fields | ✅ | ✅ | ✅ |
| Create Field | ❌ | ❌ | ✅ |
| Create Reservation | ❌ | ✅ | ❌ |
| Confirm Reservation | ❌ | ❌ | ✅ |
| Validate Code | ❌ | ❌ | ✅ |

