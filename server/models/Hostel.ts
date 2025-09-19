import mongoose from 'mongoose';
import { Hostel, HostelAllocation } from '@shared/schema';

const HostelSchema = new mongoose.Schema<Hostel>({
  name: { type: String, required: true },
  totalRooms: { type: Number, required: true, min: 1 },
  occupiedRooms: { type: Number, default: 0, min: 0 },
  warden: { type: String, required: true },
  facilities: [{ type: String }],
}, {
  timestamps: true
});

const HostelAllocationSchema = new mongoose.Schema<HostelAllocation>({
  userId: { type: String, required: true, ref: 'User' },
  hostelId: { type: String, required: true, ref: 'Hostel' },
  roomNumber: { type: String, required: true },
  allocatedAt: { type: Date, default: Date.now },
  status: { 
    type: String, 
    enum: ['ACTIVE', 'REQUESTED', 'PENDING', 'REJECTED'],
    default: 'PENDING'
  },
  academicYear: { type: String, required: true },
}, {
  timestamps: true
});

export const HostelModel = mongoose.model<Hostel>('Hostel', HostelSchema);
export const HostelAllocationModel = mongoose.model<HostelAllocation>('HostelAllocation', HostelAllocationSchema);
