const mongoose = require('mongoose');

let isConnected = false;

async function connectMongo(uri) {
  if (isConnected) return mongoose.connection;
  if (!uri) {
    console.warn('MONGODB_URI not set; continuing without DB connection');
    return null;
  }
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('Connected to MongoDB');
    return mongoose.connection;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    throw err;
  }
}

const profileSchema = new mongoose.Schema(
  {
    email: { type: String, index: true },
    profileId: { type: String, index: true },
    unlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);

module.exports = { connectMongo, Profile };
