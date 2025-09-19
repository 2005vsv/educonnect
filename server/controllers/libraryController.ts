import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

export const getAllBooks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const books = await storage.getAllBooks();
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch books" });
  }
};

export const createBook = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const borrowBook = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const returnBook = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const getMyBooks = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const getBookByQR = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const searchBooks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { query } = req.query;
    const books = await storage.getAllBooks();
    
    if (!query) {
      return res.json(books);
    }
    
    const filteredBooks = books.filter(book => 
      book.title.toLowerCase().includes(query.toString().toLowerCase()) ||
      book.author.toLowerCase().includes(query.toString().toLowerCase()) ||
      book.category.toLowerCase().includes(query.toString().toLowerCase())
    );
    
    res.json(filteredBooks);
  } catch (error) {
    res.status(500).json({ message: "Failed to search books" });
  }
};
