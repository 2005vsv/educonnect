import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';

export const getRiskScore = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const fees = await storage.getFeesByUser(user.id);
    const pendingFees = fees.filter(fee => !fee.isPaid && fee.dueDate < new Date());
    
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    const recommendations: string[] = [];
    
    // Simple risk calculation logic
    if (user.gpa < 6.0) {
      riskLevel = 'HIGH';
      recommendations.push('Consider seeking academic counseling');
      recommendations.push('Focus on improving study habits');
    } else if (user.gpa < 7.5) {
      riskLevel = 'MEDIUM';
      recommendations.push('Focus on improving academic performance');
    }
    
    if (user.attendance < 75) {
      riskLevel = riskLevel === 'LOW' ? 'MEDIUM' : 'HIGH';
      recommendations.push('Improve attendance to meet minimum requirements');
      recommendations.push('Contact professors for makeup opportunities');
    }
    
    if (pendingFees.length > 0) {
      riskLevel = riskLevel === 'LOW' ? 'MEDIUM' : 'HIGH';
      recommendations.push('Clear pending fees to avoid academic holds');
      recommendations.push('Contact finance office for payment plans');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Keep up the excellent work!');
      recommendations.push('Consider mentoring other students');
    }
    
    const analytics = {
      riskLevel,
      gpaScore: user.gpa,
      attendanceScore: user.attendance,
      feeStatus: pendingFees.length > 0 ? 'OVERDUE' : 'CURRENT',
      recommendations,
      lastUpdated: new Date(),
      metrics: {
        academicPerformance: user.gpa >= 7.5 ? 'GOOD' : user.gpa >= 6.0 ? 'AVERAGE' : 'POOR',
        attendanceStatus: user.attendance >= 90 ? 'EXCELLENT' : user.attendance >= 75 ? 'GOOD' : 'POOR',
        financialStatus: pendingFees.length === 0 ? 'CURRENT' : 'OVERDUE',
        engagementLevel: user.points > 1000 ? 'HIGH' : user.points > 500 ? 'MEDIUM' : 'LOW'
      }
    };
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: "Failed to calculate risk score" });
  }
};

export const getStudentAnalytics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const fees = await storage.getFeesByUser(user.id);
    const borrowRecords = await storage.getBorrowRecordsByUser(user.id);
    const userAchievements = await storage.getUserAchievements(user.id);
    
    const analytics = {
      academicProgress: {
        currentGPA: user.gpa,
        attendance: user.attendance,
        level: user.level,
        points: user.points
      },
      financialSummary: {
        totalFees: fees.reduce((sum, fee) => sum + fee.amount, 0),
        paidFees: fees.filter(f => f.isPaid).reduce((sum, fee) => sum + fee.amount, 0),
        pendingFees: fees.filter(f => !f.isPaid).reduce((sum, fee) => sum + fee.amount, 0),
        overdueCount: fees.filter(f => !f.isPaid && f.dueDate < new Date()).length
      },
      libraryActivity: {
        totalBorrowed: borrowRecords.length,
        currentlyBorrowed: borrowRecords.filter(r => !r.isReturned).length,
        returned: borrowRecords.filter(r => r.isReturned).length,
        overdue: borrowRecords.filter(r => !r.isReturned && r.dueDate < new Date()).length
      },
      achievements: {
        total: userAchievements.length,
        recent: userAchievements.slice(-5),
        pointsEarned: user.points
      }
    };
    
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch student analytics" });
  }
};

export const getSystemAnalytics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    // This would need comprehensive analytics implementation
    // For now return basic system stats
    const books = await storage.getAllBooks();
    const jobs = await storage.getAllJobs();
    const achievements = await storage.getAllAchievements();
    
    const systemStats = {
      library: {
        totalBooks: books.length,
        availableBooks: books.reduce((sum, book) => sum + book.availableCopies, 0),
        borrowedBooks: books.reduce((sum, book) => sum + (book.totalCopies - book.availableCopies), 0)
      },
      placements: {
        activeJobs: jobs.filter(j => j.isActive).length,
        totalCompanies: new Set(jobs.map(j => j.company)).size,
        jobTypes: {
          fullTime: jobs.filter(j => j.type === 'FULL_TIME').length,
          partTime: jobs.filter(j => j.type === 'PART_TIME').length,
          internship: jobs.filter(j => j.type === 'INTERNSHIP').length
        }
      },
      gamification: {
        totalAchievements: achievements.length,
        activeAchievements: achievements.filter(a => a.isActive).length,
        achievementTypes: {
          badges: achievements.filter(a => a.type === 'BADGE').length,
          trophies: achievements.filter(a => a.type === 'TROPHY').length,
          milestones: achievements.filter(a => a.type === 'MILESTONE').length
        }
      }
    };
    
    res.json(systemStats);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch system analytics" });
  }
};
