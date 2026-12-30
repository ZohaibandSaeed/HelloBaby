require('dotenv').config();

const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  databaseUrl: process.env.DATABASE_URL,
  chatDatabaseUrl: process.env.CHAT_DATABASE_URL,
  pusher: {
    appId: process.env.PUSHER_APP_ID || '',
    key: process.env.PUSHER_KEY || '',
    secret: process.env.PUSHER_SECRET || '',
    cluster: process.env.PUSHER_CLUSTER || 'ap2',
  },
  imagekit: {
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY || '',
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY || '',
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || '',
  },
  ocrGemini: {
    apiKey: process.env.OCR_GEMINI_API_KEY || '',
    model: process.env.OCR_GEMINI_MODEL || 'gemini-3.8-flash',
  },
  google: {
    patientWebClientId: process.env.GOOGLE_PATIENT_WEB_CLIENT_ID || '',
    doctorWebClientId: process.env.GOOGLE_DOCTOR_WEB_CLIENT_ID || '',
    patientAndroidClientId: process.env.GOOGLE_PATIENT_ANDROID_CLIENT_ID || '',
    doctorAndroidClientId: process.env.GOOGLE_DOCTOR_ANDROID_CLIENT_ID || '',
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
};

module.exports = env;
