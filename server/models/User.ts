import mongoose from 'mongoose';
import { User } from '@shared/schema';

const UserSchema = new mongoose.Schema<User>({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ['STUDENT', 'ADMIN'], default: 'STUDENT' },
  studentId: { type: String },
  phone: { type: String },
  gpa: { type: Number, default: 0, min: 0, max: 10 },
  attendance: { type: Number, default: 0, min: 0, max: 100 },
  points: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  profilePicture: { type: String },
}, {
  timestamps: true
});

export const UserModel = mongoose.model<User>('User', UserSchema);
