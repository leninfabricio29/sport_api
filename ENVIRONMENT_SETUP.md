# 🔧 Environment Setup Guide

Complete guide to setting up all required services for the Sports Field Reservation API.

## 📋 Services Required

1. MongoDB (Database)
2. Cloudinary (Image Storage)
3. Firebase (Push Notifications)

---

## 🗄️ MongoDB Setup

### Option 1: Local MongoDB (Using Docker - Recommended)

**Prerequisites**: Docker installed

```bash
# Start MongoDB container
docker-compose up -d

# MongoDB will be running on localhost:27017
# Default credentials - admin:admin
```

Connection string for `.env`:
```
MONGO_URI=mongodb://localhost:27017/sport_api
```

### Option 2: MongoDB Atlas (Cloud)

**Steps:**

1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Create an account" or login
3. Create a new project
4. Create a new cluster (select free tier)
5. Set up database user and password
6. Click "Connect" and copy connection string
7. Replace `<username>` and `<password>` with your credentials
8. Add to `.env`:

```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/sport_api?retryWrites=true&w=majority
```

### Verify MongoDB Connection

```bash
# If using local MongoDB
mongosh "mongodb://localhost:27017/sport_api"

# Or check via API health endpoint
curl http://localhost:3000/health
```

---

## 📸 Cloudinary Setup

**Cloudinary** is a cloud service for image storage, transformation, and delivery.

### Steps:

1. **Create Account**
   - Go to https://cloudinary.com/users/register/free
   - Sign up with email or Google/GitHub

2. **Get Your Credentials**
   - Login to https://console.cloudinary.com
   - You'll see your credentials on the dashboard:
     - **Cloud Name** (top of dashboard)
     - **API Key** (below Cloud Name)
     - **API Secret** (click "Generate new" if not visible)

3. **Add to `.env`**

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Example Dashboard View

```
Dashboard
├── Cloud Name: ab1cd2ef3gh
├── Account -> Your settings
├── Settings ->
│   └── Environment variable:
│       └── api_key: 123456789012345
│       └── api_secret: abcdefghijklmnop
```

### Create Folders (Optional but Recommended)

In Cloudinary console, create folders:
- `sport_api/businesses` (for business images)
- `sport_api/reservations/payments` (for payment proofs)

The API will automatically use these folders.

---

## 🔥 Firebase Setup

**Firebase** is used for push notifications.

### Step 1: Create Firebase Project

1. Go to https://firebase.google.com
2. Click "Go to console"
3. Click "Add project"
4. Enter project name (e.g., "sport-api")
5. Enable Google Analytics (optional)
6. Click "Create project"
7. Wait for project to be created

### Step 2: Generate Service Account Key

1. In Firebase console, click **⚙️ Settings** (top left)
2. Go to **"Service accounts"** tab
3. Click **"Generate new private key"**
4. A JSON file will download - **save it securely**

### Step 3: Extract Values from JSON

Open the downloaded JSON file and find these values:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "your-private-key-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "your-email@your-project.iam.gserviceaccount.com",
  "client_id": "your-client-id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "your-cert-url"
}
```

### Step 4: Add to `.env`

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nXXXXX...\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_CERT_URL=your-cert-url
```

### Important Notes for Private Key

When copying `FIREBASE_PRIVATE_KEY`:
- It contains literal `\n` characters (newlines)
- In `.env`, keep them as `\n` (not actual newlines)
- The config will convert them: `.replace(/\\n/g, '\n')`

**Example:**
```
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQE...\n-----END PRIVATE KEY-----\n
```

---

## ✅ Complete `.env` Template

Create a `.env` file with all values:

```env
# =========== DATABASE ===========
MONGO_URI=mongodb://localhost:27017/sport_api

# =========== JWT ===========
JWT_SECRET=your_super_secret_key_here_at_least_32_characters_long_1234567890

# =========== CLOUDINARY ===========
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz

# =========== FIREBASE ===========
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=abc123def456
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQE...\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=123456789
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/...

# =========== SERVER ===========
PORT=3000
NODE_ENV=development
```

---

## 🧪 Verify All Services

### 1. Verify MongoDB

```bash
# Check if running (Docker)
docker ps | grep mongodb

# Connect to database
mongosh "mongodb://localhost:27017/sport_api"

# If connected, you should see:
# sport_api> 
```

### 2. Verify Cloudinary

```bash
# Check credentials are loaded
# Can test via API by uploading an image
curl -F "file=@image.jpg" \
  -F "upload_preset=your_preset" \
  https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/image/upload
```

### 3. Verify Firebase

```bash
# Check by running the server
npm run dev

# If no errors about Firebase, credentials are correct
```

### 4. Test Server

```bash
curl http://localhost:3000/health

# Expected response:
{
  "status": "ok",
  "message": "Sports Field Reservation API is running"
}
```

---

## 🚨 Common Issues & Solutions

### Issue: MongoDB Connection Refused

**Solution:**
1. Ensure Docker is running: `docker ps`
2. Start container: `docker-compose up -d`
3. Check logs: `docker logs sport_api_mongodb`

### Issue: Cloudinary Upload Fails

**Error**: "Unauthorized"
1. Check API Key and Secret are correct
2. Verify spaces/special characters in credentials
3. Test in Cloudinary console directly

### Issue: Firebase Initialization Fails

**Error**: "Service Account credentials invalid"
1. Verify all Firebase env variables are present
2. Check `FIREBASE_PRIVATE_KEY` format (should have `\n`)
3. Ensure `client_email` ends with `.iam.gserviceaccount.com`

### Issue: JWT Errors

**Error**: "Invalid token" or "Token not provided"
1. Ensure `JWT_SECRET` is set in `.env`
2. Secret should be at least 32 characters
3. Regenerate secret if needed

---

## 🔄 Updating Credentials

If you need to update any credentials:

1. Get new values from service console
2. Update `.env` file
3. Restart server: `npm run dev`
4. Test with health check or API call

---

## 📱 Setting Up Push Notifications (Optional)

For Firebase notifications in client app:

1. Create Firebase web app in console
2. Get `firebaseConfig` object
3. Implement in your client app:

```javascript
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken } from 'firebase/messaging';

const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

// Get device token
getToken(messaging, { vapidKey: 'YOUR_PUBLIC_KEY' })
  .then(token => {
    // Send this token to backend
    console.log('Device token:', token);
  });
```

---

## 🔐 Security Best Practices

1. **Never commit `.env` file** - Add to `.gitignore`
2. **Keep credentials private** - Don't share API keys
3. **Rotate keys periodically** - For production
4. **Use strong JWT_SECRET** - At least 32 random characters
5. **Enable API restrictions** - On Cloudinary and Firebase
6. **Backup credentials** - Store securely (password manager)

---

## 📞 Support Resources

- **MongoDB**: https://docs.mongodb.com
- **Cloudinary**: https://cloudinary.com/documentation
- **Firebase**: https://firebase.google.com/docs
- **Node.js**: https://nodejs.org/en/docs

---

Once all services are configured and `.env` is complete, you're ready to run:

```bash
npm install
npm run dev
```

Happy coding! 🚀
