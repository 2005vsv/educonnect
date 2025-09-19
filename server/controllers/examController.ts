import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

export const getAllExams = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const exams = await storage.getExamsByUser(req.user!.id);
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch exams" });
  }
};

export const createExam = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const examSchema = z.object({
      subject: z.string(),
      type: z.enum(['MIDTERM', 'FINAL', 'QUIZ', 'PRACTICAL']),
      date: z.string().datetime(),
      duration: z.number().positive(),
      totalMarks: z.number().positive(),
      passingMarks: z.number().positive(),
      venue: z.string(),
      instructions: z.string().optional(),
      semester: z.string(),
      academicYear: z.string()
    });

    const examData = examSchema.parse(req.body);
    const exam = await storage.createExam({
      ...examData,
      date: new Date(examData.date)
    });
    
    res.status(201).json(exam);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ message: "Failed to create exam" });
  }
};

export const getExamById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const exams = await storage.getAllExams();
    const exam = exams.find(e => e.id === id);
    
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }
    
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch exam" });
  }
};

export const getUpcomingExams = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const exams = await storage.getExamsByUser(req.user!.id);
    const upcomingExams = exams.filter(exam => exam.date > new Date());
    
    // Sort by date
    upcomingExams.sort((a, b) => a.date.getTime() - b.date.getTime());
    
    res.json(upcomingExams);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch upcoming exams" });
  }
};

export const getExamResults = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // This would need exam results implementation in storage
    // For now return empty array
    res.json([]);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch exam results" });
  }
};

export const getExamTimetable = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { semester, academicYear } = req.query;
    const exams = await storage.getExamsByUser(req.user!.id);
    
    let filteredExams = exams;
    
    if (semester) {
      filteredExams = filteredExams.filter(exam => exam.semester === semester);
    }
    
    if (academicYear) {
      filteredExams = filteredExams.filter(exam => exam.academicYear === academicYear);
    }
    
    // Sort by date
    filteredExams.sort((a, b) => a.date.getTime() - b.date.getTime());
    
    res.json(filteredExams);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch exam timetable" });
  }
};
