import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { requireAuth, requireAdmin } from "./middleware/auth";
import { storage } from "./storage";
import { z } from "zod";
import { createHash } from "crypto";
import QRCode from "qrcode";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Fee Management Routes
  app.get("/api/fees", requireAuth, async (req, res) => {
    try {
      const fees = await storage.getFeesByUser(req.user!.id);
      res.json(fees);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fees" });
    }
  });

  app.post("/api/fees/:id/pay", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const updatedFee = await storage.updateFee(id, {
        isPaid: true,
        paidAt: new Date()
      });
      
      if (!updatedFee) {
        return res.status(404).json({ message: "Fee not found" });
      }
      
      res.json(updatedFee);
    } catch (error) {
      res.status(500).json({ message: "Failed to process payment" });
    }
  });

  // Library Routes
  app.get("/api/books", requireAuth, async (req, res) => {
    try {
      const books = await storage.getAllBooks();
      res.json(books);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch books" });
    }
  });

  app.post("/api/books", requireAdmin, async (req, res) => {
    try {
      const bookSchema = z.object({
        title: z.string(),
        author: z.string(),
        isbn: z.string(),
        category: z.string(),
        totalCopies: z.number().positive(),
        description: z.string().optional(),
        publishedYear: z.number().optional()
      });

      const bookData = bookSchema.parse(req.body);
      const book = await storage.createBook({
        ...bookData,
        availableCopies: bookData.totalCopies
      });
      
      res.status(201).json(book);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create book" });
    }
  });

  app.post("/api/books/:id/borrow", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const book = await storage.getBookById(id);
      
      if (!book || book.availableCopies <= 0) {
        return res.status(400).json({ message: "Book not available" });
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14); // 2 weeks borrowing period

      const borrowRecord = await storage.createBorrowRecord({
        userId: req.user!.id,
        bookId: id,
        borrowDate: new Date(),
        dueDate,
        isReturned: false,
        fineAmount: 0
      });

      await storage.updateBook(id, {
        availableCopies: book.availableCopies - 1
      });

      res.status(201).json(borrowRecord);
    } catch (error) {
      res.status(500).json({ message: "Failed to borrow book" });
    }
  });

  app.post("/api/books/:id/return", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const borrowRecords = await storage.getBorrowRecordsByUser(req.user!.id);
      const activeRecord = borrowRecords.find(record => 
        record.bookId === id && !record.isReturned
      );

      if (!activeRecord) {
        return res.status(404).json({ message: "No active borrow record found" });
      }

      const updatedRecord = await storage.updateBorrowRecord(activeRecord.id, {
        isReturned: true,
        returnDate: new Date()
      });

      const book = await storage.getBookById(id);
      if (book) {
        await storage.updateBook(id, {
          availableCopies: book.availableCopies + 1
        });
      }

      res.json(updatedRecord);
    } catch (error) {
      res.status(500).json({ message: "Failed to return book" });
    }
  });

  app.get("/api/library/my-books", requireAuth, async (req, res) => {
    try {
      const borrowRecords = await storage.getBorrowRecordsByUser(req.user!.id);
      const booksWithRecords = await Promise.all(
        borrowRecords.map(async (record) => {
          const book = await storage.getBookById(record.bookId);
          return { ...record, book };
        })
      );
      res.json(booksWithRecords);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch borrowed books" });
    }
  });

  // QR Code scanning for books
  app.get("/api/books/qr/:qrCode", requireAuth, async (req, res) => {
    try {
      const { qrCode } = req.params;
      const book = await storage.getBookByQR(qrCode);
      
      if (!book) {
        return res.status(404).json({ message: "Book not found" });
      }
      
      res.json(book);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch book by QR" });
    }
  });

  // Hostel Routes
  app.get("/api/hostels", requireAuth, async (req, res) => {
    try {
      const hostels = await storage.getAllHostels();
      res.json(hostels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hostels" });
    }
  });

  app.get("/api/hostel/my-allocation", requireAuth, async (req, res) => {
    try {
      const allocation = await storage.getHostelAllocationByUser(req.user!.id);
      if (!allocation) {
        return res.status(404).json({ message: "No hostel allocation found" });
      }
      res.json(allocation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch hostel allocation" });
    }
  });

  // Exam Routes
  app.get("/api/exams", requireAuth, async (req, res) => {
    try {
      const exams = await storage.getExamsByUser(req.user!.id);
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exams" });
    }
  });

  // Placement Routes
  app.get("/api/jobs", requireAuth, async (req, res) => {
    try {
      const jobs = await storage.getAllJobs();
      res.json(jobs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.post("/api/jobs", requireAdmin, async (req, res) => {
    try {
      const jobSchema = z.object({
        title: z.string(),
        company: z.string(),
        description: z.string(),
        requirements: z.array(z.string()),
        salary: z.string(),
        location: z.string(),
        type: z.enum(['FULL_TIME', 'PART_TIME', 'INTERNSHIP']),
        applicationDeadline: z.string().datetime()
      });

      const jobData = jobSchema.parse(req.body);
      const job = await storage.createJob({
        ...jobData,
        applicationDeadline: new Date(jobData.applicationDeadline),
        postedBy: req.user!.id,
        isActive: true
      });
      
      res.status(201).json(job);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  // Certificate Routes
  app.get("/api/certificates", requireAuth, async (req, res) => {
    try {
      const certificates = await storage.getCertificatesByUser(req.user!.id);
      res.json(certificates);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch certificates" });
    }
  });

  app.post("/api/certificates/issue", requireAdmin, async (req, res) => {
    try {
      const certSchema = z.object({
        userId: z.string(),
        title: z.string(),
        description: z.string(),
        issueDate: z.string().datetime().optional(),
        metadata: z.record(z.any()).optional()
      });

      const certData = certSchema.parse(req.body);
      
      // Generate blockchain hash
      const hashData = `${certData.userId}:${certData.title}:${Date.now()}`;
      const blockchainHash = createHash('sha256').update(hashData).digest('hex');
      
      // Generate QR code
      const verifyUrl = `${process.env.BASE_URL || 'http://localhost:5000'}/verify/${blockchainHash}`;
      const qrCode = await QRCode.toDataURL(verifyUrl);

      const certificate = await storage.createCertificate({
        ...certData,
        issueDate: certData.issueDate ? new Date(certData.issueDate) : new Date(),
        blockchainHash,
        qrCode,
        isVerified: true
      });
      
      res.status(201).json(certificate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation failed", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to issue certificate" });
    }
  });

  app.get("/api/certificates/verify/:hash", async (req, res) => {
    try {
      const { hash } = req.params;
      const certificate = await storage.findCertificateByHash(hash);
      
      if (!certificate) {
        return res.status(404).json({ message: "Certificate not found or invalid" });
      }
      
      res.json({
        isValid: true,
        certificate: {
          title: certificate.title,
          description: certificate.description,
          issueDate: certificate.issueDate,
          isVerified: certificate.isVerified
        }
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to verify certificate" });
    }
  });

  // Gamification Routes
  app.get("/api/achievements", requireAuth, async (req, res) => {
    try {
      const achievements = await storage.getAllAchievements();
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get("/api/achievements/my", requireAuth, async (req, res) => {
    try {
      const userAchievements = await storage.getUserAchievements(req.user!.id);
      const achievementsWithDetails = await Promise.all(
        userAchievements.map(async (ua) => {
          const achievement = await storage.getAllAchievements();
          const details = achievement.find(a => a.id === ua.achievementId);
          return { ...ua, achievement: details };
        })
      );
      res.json(achievementsWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user achievements" });
    }
  });

  // Analytics Route
  app.get("/api/analytics/score", requireAuth, async (req, res) => {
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
      } else if (user.gpa < 7.5) {
        riskLevel = 'MEDIUM';
        recommendations.push('Focus on improving academic performance');
      }
      
      if (user.attendance < 75) {
        riskLevel = riskLevel === 'LOW' ? 'MEDIUM' : 'HIGH';
        recommendations.push('Improve attendance to meet minimum requirements');
      }
      
      if (pendingFees.length > 0) {
        riskLevel = riskLevel === 'LOW' ? 'MEDIUM' : 'HIGH';
        recommendations.push('Clear pending fees to avoid academic holds');
      }
      
      if (recommendations.length === 0) {
        recommendations.push('Keep up the excellent work!');
      }
      
      res.json({
        riskLevel,
        gpaScore: user.gpa,
        attendanceScore: user.attendance,
        feeStatus: pendingFees.length > 0 ? 'OVERDUE' : 'CURRENT',
        recommendations
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate risk score" });
    }
  });

  // Chatbot Webhook Routes
  app.post("/api/webhook/whatsapp", async (req, res) => {
    try {
      // Handle WhatsApp webhook
      const { message, from } = req.body;
      
      let response = "I'm here to help! Try asking: 'my fees', 'exam schedule', 'hostel details', or 'library books'";
      
      if (message.toLowerCase().includes('fees')) {
        response = "To check your fees, please log into the portal. You can also say 'help' for more options.";
      } else if (message.toLowerCase().includes('exam')) {
        response = "Your upcoming exams are displayed in the portal. Check the Examinations section for detailed schedules.";
      } else if (message.toLowerCase().includes('hostel')) {
        response = "Your hostel information is available in the Hostel Management section of the portal.";
      } else if (message.toLowerCase().includes('library')) {
        response = "Check your borrowed books in the Library section. You can also scan QR codes to get book information.";
      }
      
      res.json({ response });
    } catch (error) {
      res.status(500).json({ message: "Failed to process WhatsApp message" });
    }
  });

  app.post("/api/webhook/telegram", async (req, res) => {
    try {
      // Handle Telegram webhook
      const { message } = req.body;
      
      let response = "Hello! I'm your student portal assistant. Ask me about fees, exams, hostel, or library.";
      
      if (message?.text) {
        const text = message.text.toLowerCase();
        if (text.includes('fees')) {
          response = "Check your fee status in the portal's Fee Management section.";
        } else if (text.includes('exam')) {
          response = "View your exam schedule in the Examinations section.";
        } else if (text.includes('hostel')) {
          response = "Your hostel details are in the Hostel Management section.";
        } else if (text.includes('library')) {
          response = "Manage your borrowed books in the Library section.";
        }
      }
      
      res.json({ response });
    } catch (error) {
      res.status(500).json({ message: "Failed to process Telegram message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
