import mongoose from 'mongoose';
import { Certificate } from '@shared/schema';

const CertificateSchema = new mongoose.Schema<Certificate>({
  userId: { type: String, required: true, ref: 'User' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  issueDate: { type: Date, required: true },
  blockchainHash: { type: String, required: true, unique: true },
  qrCode: { type: String, required: true, unique: true },
  isVerified: { type: Boolean, default: true },
  metadata: { type: Map, of: mongoose.Schema.Types.Mixed },
}, {
  timestamps: true
});

export const CertificateModel = mongoose.model<Certificate>('Certificate', CertificateSchema);
