import { 
  User, InsertUser, Fee, InsertFee, Book, InsertBook, 
  BorrowRecord, InsertBorrowRecord, Exam, InsertExam,
  Job, InsertJob, Certificate, InsertCertificate,
  Achievement, InsertAchievement, UserAchievement, InsertUserAchievement,
  Hostel, InsertHostel, HostelAllocation, InsertHostelAllocation
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Fee operations
  getFeesByUser(userId: string): Promise<Fee[]>;
  createFee(fee: InsertFee): Promise<Fee>;
  updateFee(id: string, updates: Partial<Fee>): Promise<Fee | undefined>;

  // Book operations
  getAllBooks(): Promise<Book[]>;
  getBookById(id: string): Promise<Book | undefined>;
  getBookByQR(qrCode: string): Promise<Book | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: string, updates: Partial<Book>): Promise<Book | undefined>;

  // Borrow operations
  getBorrowRecordsByUser(userId: string): Promise<BorrowRecord[]>;
  createBorrowRecord(record: InsertBorrowRecord): Promise<BorrowRecord>;
  updateBorrowRecord(id: string, updates: Partial<BorrowRecord>): Promise<BorrowRecord | undefined>;

  // Exam operations
  getAllExams(): Promise<Exam[]>;
  getExamsByUser(userId: string): Promise<Exam[]>;
  createExam(exam: InsertExam): Promise<Exam>;

  // Job operations
  getAllJobs(): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;

  // Certificate operations
  getCertificatesByUser(userId: string): Promise<Certificate[]>;
  getCertificateById(id: string): Promise<Certificate | undefined>;
  findCertificateByHash(blockchainHash: string): Promise<Certificate | undefined>;
  createCertificate(certificate: InsertCertificate & { blockchainHash: string, qrCode: string }): Promise<Certificate>;

  // Achievement operations
  getAllAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  createUserAchievement(achievement: InsertUserAchievement): Promise<UserAchievement>;

  // Hostel operations
  getAllHostels(): Promise<Hostel[]>;
  getHostelAllocationByUser(userId: string): Promise<HostelAllocation | undefined>;
  createHostelAllocation(allocation: InsertHostelAllocation): Promise<HostelAllocation>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private fees: Map<string, Fee> = new Map();
  private books: Map<string, Book> = new Map();
  private borrowRecords: Map<string, BorrowRecord> = new Map();
  private exams: Map<string, Exam> = new Map();
  private jobs: Map<string, Job> = new Map();
  private certificates: Map<string, Certificate> = new Map();
  private achievements: Map<string, Achievement> = new Map();
  private userAchievements: Map<string, UserAchievement> = new Map();
  private hostels: Map<string, Hostel> = new Map();
  private hostelAllocations: Map<string, HostelAllocation> = new Map();

  constructor() {
    // Initialize with seed data
    this.seedData();
  }

  private seedData() {
    // Seed admin user
    const adminId = randomUUID();
    const admin: User = {
      id: adminId,
      username: "admin",
      email: "admin@studentportal.edu",
      password: "$2a$10$dummy_hashed_password_admin",
      firstName: "Admin",
      lastName: "User",
      role: "ADMIN",
      gpa: 0,
      attendance: 0,
      points: 0,
      level: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(adminId, admin);

    // Seed student user
    const studentId = randomUUID();
    const student: User = {
      id: studentId,
      username: "johndoe",
      email: "john.doe@student.edu",
      password: "$2a$10$dummy_hashed_password_student",
      firstName: "John",
      lastName: "Doe",
      role: "STUDENT",
      studentId: "STU001",
      phone: "+1234567890",
      gpa: 8.5,
      attendance: 92,
      points: 1250,
      level: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(studentId, student);

    // Seed books
    const books = [
      {
        title: "Data Structures and Algorithms",
        author: "Thomas H. Cormen",
        isbn: "978-0262033848",
        category: "Computer Science",
        totalCopies: 10,
        availableCopies: 7,
        description: "A comprehensive guide to algorithms and data structures",
        publishedYear: 2009,
      },
      {
        title: "Operating System Concepts",
        author: "Abraham Silberschatz",
        isbn: "978-1118063330",
        category: "Computer Science",
        totalCopies: 8,
        availableCopies: 5,
        description: "Fundamental concepts in operating systems",
        publishedYear: 2012,
      },
      {
        title: "Database System Concepts",
        author: "Henry F. Korth",
        isbn: "978-0073523323",
        category: "Computer Science",
        totalCopies: 12,
        availableCopies: 9,
        description: "Comprehensive database concepts and design",
        publishedYear: 2010,
      },
    ];

    books.forEach((bookData) => {
      const bookId = randomUUID();
      const book: Book = {
        id: bookId,
        ...bookData,
        qrCode: `QR_${bookId}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.books.set(bookId, book);
    });

    // Seed exam
    const examId = randomUUID();
    const exam: Exam = {
      id: examId,
      subject: "Data Structures",
      type: "MIDTERM",
      date: new Date("2024-03-15T09:00:00Z"),
      duration: 180,
      totalMarks: 100,
      passingMarks: 40,
      venue: "Exam Hall A",
      instructions: "Please bring your student ID and calculator",
      semester: "Spring 2024",
      academicYear: "2023-24",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.exams.set(examId, exam);

    // Seed job posting
    const jobId = randomUUID();
    const job: Job = {
      id: jobId,
      title: "Software Engineer",
      company: "TechCorp Solutions",
      description: "Join our dynamic team of developers working on cutting-edge projects",
      requirements: ["JavaScript", "React", "Node.js", "MongoDB"],
      salary: "$70,000 - $90,000",
      location: "San Francisco, CA",
      type: "FULL_TIME",
      applicationDeadline: new Date("2024-04-30T23:59:59Z"),
      isActive: true,
      postedBy: adminId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.jobs.set(jobId, job);

    // Seed fees
    const feeId = randomUUID();
    const fee: Fee = {
      id: feeId,
      userId: studentId,
      type: "TUITION",
      amount: 15000,
      dueDate: new Date("2024-03-31T23:59:59Z"),
      isPaid: false,
      description: "Spring Semester Tuition Fee",
      semester: "Spring 2024",
      academicYear: "2023-24",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.fees.set(feeId, fee);

    // Seed hostel
    const hostelId = randomUUID();
    const hostel: Hostel = {
      id: hostelId,
      name: "Golden Hostel",
      totalRooms: 200,
      occupiedRooms: 180,
      warden: "Mr. Smith",
      facilities: ["Wi-Fi", "Laundry", "Cafeteria", "Gym", "Study Hall"],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.hostels.set(hostelId, hostel);

    // Seed hostel allocation
    const allocationId = randomUUID();
    const allocation: HostelAllocation = {
      id: allocationId,
      userId: studentId,
      hostelId: hostelId,
      roomNumber: "205-A",
      allocatedAt: new Date(),
      status: "ACTIVE",
      academicYear: "2023-24",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.hostelAllocations.set(allocationId, allocation);

    // Seed achievements
    const achievementId = randomUUID();
    const achievement: Achievement = {
      id: achievementId,
      name: "Perfect Attendance",
      description: "Maintain 100% attendance for a semester",
      type: "BADGE",
      points: 100,
      icon: "fa-calendar-check",
      requirements: { attendance: 100 },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.achievements.set(achievementId, achievement);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Fee operations
  async getFeesByUser(userId: string): Promise<Fee[]> {
    return Array.from(this.fees.values()).filter(fee => fee.userId === userId);
  }

  async createFee(insertFee: InsertFee): Promise<Fee> {
    const id = randomUUID();
    const fee: Fee = { 
      ...insertFee, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.fees.set(id, fee);
    return fee;
  }

  async updateFee(id: string, updates: Partial<Fee>): Promise<Fee | undefined> {
    const fee = this.fees.get(id);
    if (!fee) return undefined;
    
    const updatedFee = { ...fee, ...updates, updatedAt: new Date() };
    this.fees.set(id, updatedFee);
    return updatedFee;
  }

  // Book operations
  async getAllBooks(): Promise<Book[]> {
    return Array.from(this.books.values());
  }

  async getBookById(id: string): Promise<Book | undefined> {
    return this.books.get(id);
  }

  async getBookByQR(qrCode: string): Promise<Book | undefined> {
    return Array.from(this.books.values()).find(book => book.qrCode === qrCode);
  }

  async createBook(insertBook: InsertBook): Promise<Book> {
    const id = randomUUID();
    const book: Book = { 
      ...insertBook, 
      id, 
      qrCode: `QR_${id}`,
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.books.set(id, book);
    return book;
  }

  async updateBook(id: string, updates: Partial<Book>): Promise<Book | undefined> {
    const book = this.books.get(id);
    if (!book) return undefined;
    
    const updatedBook = { ...book, ...updates, updatedAt: new Date() };
    this.books.set(id, updatedBook);
    return updatedBook;
  }

  // Borrow operations
  async getBorrowRecordsByUser(userId: string): Promise<BorrowRecord[]> {
    return Array.from(this.borrowRecords.values()).filter(record => record.userId === userId);
  }

  async createBorrowRecord(insertRecord: InsertBorrowRecord): Promise<BorrowRecord> {
    const id = randomUUID();
    const record: BorrowRecord = { 
      ...insertRecord, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.borrowRecords.set(id, record);
    return record;
  }

  async updateBorrowRecord(id: string, updates: Partial<BorrowRecord>): Promise<BorrowRecord | undefined> {
    const record = this.borrowRecords.get(id);
    if (!record) return undefined;
    
    const updatedRecord = { ...record, ...updates, updatedAt: new Date() };
    this.borrowRecords.set(id, updatedRecord);
    return updatedRecord;
  }

  // Exam operations
  async getAllExams(): Promise<Exam[]> {
    return Array.from(this.exams.values());
  }

  async getExamsByUser(userId: string): Promise<Exam[]> {
    // For simplicity, return all exams (in real app, filter by user's courses)
    return Array.from(this.exams.values());
  }

  async createExam(insertExam: InsertExam): Promise<Exam> {
    const id = randomUUID();
    const exam: Exam = { 
      ...insertExam, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.exams.set(id, exam);
    return exam;
  }

  // Job operations
  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values()).filter(job => job.isActive);
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = { 
      ...insertJob, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.jobs.set(id, job);
    return job;
  }

  // Certificate operations
  async getCertificatesByUser(userId: string): Promise<Certificate[]> {
    return Array.from(this.certificates.values()).filter(cert => cert.userId === userId);
  }

  async getCertificateById(id: string): Promise<Certificate | undefined> {
    return this.certificates.get(id);
  }

  async findCertificateByHash(blockchainHash: string): Promise<Certificate | undefined> {
    return Array.from(this.certificates.values()).find(cert => cert.blockchainHash === blockchainHash);
  }

  async createCertificate(certificateData: InsertCertificate & { blockchainHash: string, qrCode: string }): Promise<Certificate> {
    const id = randomUUID();
    const certificate: Certificate = { 
      ...certificateData, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.certificates.set(id, certificate);
    return certificate;
  }

  // Achievement operations
  async getAllAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values()).filter(achievement => achievement.isActive);
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return Array.from(this.userAchievements.values()).filter(ua => ua.userId === userId);
  }

  async createUserAchievement(insertUA: InsertUserAchievement): Promise<UserAchievement> {
    const id = randomUUID();
    const userAchievement: UserAchievement = { 
      ...insertUA, 
      id, 
      createdAt: new Date() 
    };
    this.userAchievements.set(id, userAchievement);
    return userAchievement;
  }

  // Hostel operations
  async getAllHostels(): Promise<Hostel[]> {
    return Array.from(this.hostels.values());
  }

  async getHostelAllocationByUser(userId: string): Promise<HostelAllocation | undefined> {
    return Array.from(this.hostelAllocations.values()).find(allocation => 
      allocation.userId === userId && allocation.status === 'ACTIVE'
    );
  }

  async createHostelAllocation(insertAllocation: InsertHostelAllocation): Promise<HostelAllocation> {
    const id = randomUUID();
    const allocation: HostelAllocation = { 
      ...insertAllocation, 
      id, 
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.hostelAllocations.set(id, allocation);
    return allocation;
  }
}

export const storage = new MemStorage();
