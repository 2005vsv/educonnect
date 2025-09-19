import mongoose from 'mongoose';
import { log } from '../utils/logger';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-portal';

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(MONGODB_URI);
    log(`MongoDB Connected: ${conn.connection.host}`, 'database');
  } catch (error) {
    log(`Error: ${error}`, 'database');
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  log('MongoDB disconnected', 'database');
});

mongoose.connection.on('error', (err) => {
  log(`MongoDB error: ${err}`, 'database');
});
