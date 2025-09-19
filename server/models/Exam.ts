import mongoose from 'mongoose';
import { Exam, ExamResult } from '@shared/schema';

const ExamSchema = new mongoose.Schema<Exam>({
  subject: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['MIDTERM', 'FINAL', 'QUIZ', 'PRACTICAL'],
    required: true 
  },
  date: { type: Date, required: true },
  duration: { type: Number, required: true, min: 1 },
  totalMarks: { type: Number, required: true, min: 1 },
  passingMarks: { type: Number, required: true, min: 0 },
  venue: { type: String, required: true },
  instructions: { type: String },
  semester: { type: String, required: true },
  academicYear: { type: String, required: true },
}, {
  timestamps: true
});

const ExamResultSchema = new mongoose.Schema<ExamResult>({
  userId: { type: String, required: true, ref: 'User' },
  examId: { type: String, required: true, ref: 'Exam' },
  marksObtained: { type: Number, required: true, min: 0 },
  grade: { type: String, required: true },
  isPassed: { type: Boolean, required: true },
}, {
  timestamps: true
});

export const ExamModel = mongoose.model<Exam>('Exam', ExamSchema);
export const ExamResultModel = mongoose.model<ExamResult>('ExamResult', ExamResultSchema);
