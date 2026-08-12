import mongoose from 'mongoose';

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) return;

  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/parkinghub';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`✅  MongoDB connected → ${conn.connection.host} / ${conn.connection.name}`);
  } catch (err) {
    console.error('❌  MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

export const getConnectionState = () => ({
  isConnected,
  state: mongoose.connection.readyState,
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  stateName: ['disconnected', 'connected', 'connecting', 'disconnecting'][
    mongoose.connection.readyState
  ] ?? 'unknown',
  host: mongoose.connection.host || null,
  db: mongoose.connection.name || null,
});
