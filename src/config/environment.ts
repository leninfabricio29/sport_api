import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Database
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/sport_api',

  // JWT
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key_here',
  jwtExpire: '7d',

  // Cloudinary
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },

  // Firebase
  firebase: {
    credentialsBase64: process.env.FIREBASE_CREDENTIALS_BASE64,
  },

  // Pusher
  pusher: {
    appId: process.env.PUSHER_APP_ID || '2133172',
    key: process.env.PUSHER_KEY || 'dcc085b8fffb8a2018b5',
    secret: process.env.PUSHER_SECRET || '6763a51bb561f9ecf565',
    cluster: process.env.PUSHER_CLUSTER || 'us2',
    useTLS: process.env.PUSHER_USE_TLS !== 'false',
  },

  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
};
