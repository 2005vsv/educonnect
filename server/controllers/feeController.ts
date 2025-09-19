import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

export const getFees = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const fees = await storage.getFeesByUser(req.user!.id);
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch fees" });
  }
};

export const payFee = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const createFee = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const feeSchema = z.object({
      userId: z.string(),
      type: z.enum(['TUITION', 'HOSTEL', 'LIBRARY', 'EXAM', 'MISCELLANEOUS']),
      amount: z.number().positive(),
      dueDate: z.string().datetime(),
      description: z.string(),
      semester: z.string(),
      academicYear: z.string()
    });

    const feeData = feeSchema.parse(req.body);
    const fee = await storage.createFee({
      ...feeData,
      dueDate: new Date(feeData.dueDate),
      isPaid: false
    });
    
    res.status(201).json(fee);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ message: "Failed to create fee" });
  }
};

export const getFeeById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const fees = await storage.getFeesByUser(req.user!.id);
    const fee = fees.find(f => f.id === id);
    
    if (!fee) {
      return res.status(404).json({ message: "Fee not found" });
    }
    
    res.json(fee);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch fee" });
  }
};
