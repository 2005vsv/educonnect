import { z } from "zod";

// User Schema
export const userSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().email(),
  password: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(['STUDENT', 'ADMIN']).default('STUDENT'),
  studentId: z.string().optional(),
  phone: z.string().optional(),
  gpa: z.number().min(0).max(10).default(0),
  attendance: z.number().min(0).max(100).default(0),
  points: z.number().default(0),
  level: z.number().default(1),
  profilePicture: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertUserSchema = userSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = z.infer<typeof userSchema>;

// Fee Schema
export const feeSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['TUITION', 'HOSTEL', 'LIBRARY', 'EXAM', 'MISCELLANEOUS']),
  amount: z.number().positive(),
  dueDate: z.date(),
  isPaid: z.boolean().default(false),
  paidAt: z.date().optional(),
  description: z.string(),
  semester: z.string(),
  academicYear: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertFeeSchema = feeSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFee = z.infer<typeof insertFeeSchema>;
export type Fee = z.infer<typeof feeSchema>;

// Book Schema
export const bookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  isbn: z.string(),
  category: z.string(),
  totalCopies: z.number().positive(),
  availableCopies: z.number().min(0),
  qrCode: z.string(),
  description: z.string().optional(),
  publishedYear: z.number().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertBookSchema = bookSchema.omit({ id: true, createdAt: true, updatedAt: true, qrCode: true });
export type InsertBook = z.infer<typeof insertBookSchema>;
export type Book = z.infer<typeof bookSchema>;

// Borrow Record Schema
export const borrowRecordSchema = z.object({
  id: z.string(),
  userId: z.string(),
  bookId: z.string(),
  borrowDate: z.date().default(() => new Date()),
  dueDate: z.date(),
  returnDate: z.date().optional(),
  isReturned: z.boolean().default(false),
  fineAmount: z.number().default(0),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertBorrowRecordSchema = borrowRecordSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBorrowRecord = z.infer<typeof insertBorrowRecordSchema>;
export type BorrowRecord = z.infer<typeof borrowRecordSchema>;

// Hostel Schema
export const hostelSchema = z.object({
  id: z.string(),
  name: z.string(),
  totalRooms: z.number().positive(),
  occupiedRooms: z.number().min(0),
  warden: z.string(),
  facilities: z.array(z.string()),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertHostelSchema = hostelSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertHostel = z.infer<typeof insertHostelSchema>;
export type Hostel = z.infer<typeof hostelSchema>;

// Hostel Allocation Schema
export const hostelAllocationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  hostelId: z.string(),
  roomNumber: z.string(),
  allocatedAt: z.date().default(() => new Date()),
  status: z.enum(['ACTIVE', 'REQUESTED', 'PENDING', 'REJECTED']),
  academicYear: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertHostelAllocationSchema = hostelAllocationSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertHostelAllocation = z.infer<typeof insertHostelAllocationSchema>;
export type HostelAllocation = z.infer<typeof hostelAllocationSchema>;

// Exam Schema
export const examSchema = z.object({
  id: z.string(),
  subject: z.string(),
  type: z.enum(['MIDTERM', 'FINAL', 'QUIZ', 'PRACTICAL']),
  date: z.date(),
  duration: z.number().positive(), // in minutes
  totalMarks: z.number().positive(),
  passingMarks: z.number().positive(),
  venue: z.string(),
  instructions: z.string().optional(),
  semester: z.string(),
  academicYear: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertExamSchema = examSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertExam = z.infer<typeof insertExamSchema>;
export type Exam = z.infer<typeof examSchema>;

// Exam Result Schema
export const examResultSchema = z.object({
  id: z.string(),
  userId: z.string(),
  examId: z.string(),
  marksObtained: z.number().min(0),
  grade: z.string(),
  isPassed: z.boolean(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertExamResultSchema = examResultSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertExamResult = z.infer<typeof insertExamResultSchema>;
export type ExamResult = z.infer<typeof examResultSchema>;

// Job Schema
export const jobSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  description: z.string(),
  requirements: z.array(z.string()),
  salary: z.string(),
  location: z.string(),
  type: z.enum(['FULL_TIME', 'PART_TIME', 'INTERNSHIP']),
  applicationDeadline: z.date(),
  isActive: z.boolean().default(true),
  postedBy: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertJobSchema = jobSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = z.infer<typeof jobSchema>;

// Job Application Schema
export const jobApplicationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  jobId: z.string(),
  status: z.enum(['APPLIED', 'SHORTLISTED', 'INTERVIEWED', 'SELECTED', 'REJECTED']),
  appliedAt: z.date().default(() => new Date()),
  resumeUrl: z.string().optional(),
  coverLetter: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertJobApplicationSchema = jobApplicationSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;
export type JobApplication = z.infer<typeof jobApplicationSchema>;

// Certificate Schema
export const certificateSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  description: z.string(),
  issueDate: z.date(),
  blockchainHash: z.string(),
  qrCode: z.string(),
  isVerified: z.boolean().default(true),
  metadata: z.record(z.any()).optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertCertificateSchema = certificateSchema.omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true, 
  blockchainHash: true, 
  qrCode: true 
});
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = z.infer<typeof certificateSchema>;

// Achievement Schema
export const achievementSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  type: z.enum(['BADGE', 'TROPHY', 'MILESTONE']),
  points: z.number().positive(),
  icon: z.string(),
  requirements: z.record(z.any()),
  isActive: z.boolean().default(true),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertAchievementSchema = achievementSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = z.infer<typeof achievementSchema>;

// User Achievement Schema
export const userAchievementSchema = z.object({
  id: z.string(),
  userId: z.string(),
  achievementId: z.string(),
  earnedAt: z.date().default(() => new Date()),
  createdAt: z.date().default(() => new Date()),
});

export const insertUserAchievementSchema = userAchievementSchema.omit({ id: true, createdAt: true });
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = z.infer<typeof userAchievementSchema>;

// Notification Schema
export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  title: z.string(),
  message: z.string(),
  type: z.enum(['INFO', 'WARNING', 'SUCCESS', 'ERROR']),
  isRead: z.boolean().default(false),
  metadata: z.record(z.any()).optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const insertNotificationSchema = notificationSchema.omit({ id: true, createdAt: true, updatedAt: true });
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = z.infer<typeof notificationSchema>;

// Analytics Schema
export const analyticsSchema = z.object({
  id: z.string(),
  userId: z.string(),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  gpaScore: z.number(),
  attendanceScore: z.number(),
  feeStatus: z.enum(['CURRENT', 'OVERDUE', 'PARTIAL']),
  lastUpdated: z.date().default(() => new Date()),
  recommendations: z.array(z.string()),
  createdAt: z.date().default(() => new Date()),
});

export const insertAnalyticsSchema = analyticsSchema.omit({ id: true, createdAt: true });
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type Analytics = z.infer<typeof analyticsSchema>;
