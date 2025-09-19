import mongoose from 'mongoose';
import { Book, BorrowRecord } from '@shared/schema';

const BookSchema = new mongoose.Schema<Book>({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  totalCopies: { type: Number, required: true, min: 1 },
  availableCopies: { type: Number, required: true, min: 0 },
  qrCode: { type: String, required: true, unique: true },
  description: { type: String },
  publishedYear: { type: Number },
}, {
  timestamps: true
});

const BorrowRecordSchema = new mongoose.Schema<BorrowRecord>({
  userId: { type: String, required: true, ref: 'User' },
  bookId: { type: String, required: true, ref: 'Book' },
  borrowDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  isReturned: { type: Boolean, default: false },
  fineAmount: { type: Number, default: 0 },
}, {
  timestamps: true
});

export const BookModel = mongoose.model<Book>('Book', BookSchema);
export const BorrowRecordModel = mongoose.model<BorrowRecord>('BorrowRecord', BorrowRecordSchema);
