import mongoose from 'mongoose';
import { Fee } from '@shared/schema';

const FeeSchema = new mongoose.Schema<Fee>({
  userId: { type: String, required: true, ref: 'User' },
  type: { 
    type: String, 
    enum: ['TUITION', 'HOSTEL', 'LIBRARY', 'EXAM', 'MISCELLANEOUS'],
    required: true 
  },
  amount: { type: Number, required: true, min: 0 },
  dueDate: { type: Date, required: true },
  isPaid: { type: Boolean, default: false },
  paidAt: { type: Date },
  description: { type: String, required: true },
  semester: { type: String, required: true },
  academicYear: { type: String, required: true },
}, {
  timestamps: true
});

export const FeeModel = mongoose.model<Fee>('Fee', FeeSchema);
