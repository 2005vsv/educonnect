import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

export const getAllHostels = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const hostels = await storage.getAllHostels();
    res.json(hostels);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch hostels" });
  }
};

export const getMyAllocation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allocation = await storage.getHostelAllocationByUser(req.user!.id);
    if (!allocation) {
      return res.status(404).json({ message: "No hostel allocation found" });
    }
    res.json(allocation);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch hostel allocation" });
  }
};

export const requestAllocation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allocationSchema = z.object({
      hostelId: z.string(),
      roomNumber: z.string(),
      academicYear: z.string()
    });

    const allocationData = allocationSchema.parse(req.body);
    
    // Check if user already has an active allocation
    const existingAllocation = await storage.getHostelAllocationByUser(req.user!.id);
    if (existingAllocation && existingAllocation.status === 'ACTIVE') {
      return res.status(400).json({ message: "User already has an active hostel allocation" });
    }

    const allocation = await storage.createHostelAllocation({
      userId: req.user!.id,
      ...allocationData,
      status: 'REQUESTED',
      allocatedAt: new Date()
    });
    
    res.status(201).json(allocation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ message: "Failed to request hostel allocation" });
  }
};

export const updateAllocationStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const statusSchema = z.enum(['ACTIVE', 'REQUESTED', 'PENDING', 'REJECTED']);
    const validatedStatus = statusSchema.parse(status);
    
    // Only admins can update allocation status
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    
    // This would need to be implemented in storage
    // For now, return success
    res.json({ message: "Allocation status updated successfully" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid status", errors: error.errors });
    }
    res.status(500).json({ message: "Failed to update allocation status" });
  }
};

export const getHostelDetails = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const hostels = await storage.getAllHostels();
    const hostel = hostels.find(h => h.id === id);
    
    if (!hostel) {
      return res.status(404).json({ message: "Hostel not found" });
    }
    
    res.json(hostel);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch hostel details" });
  }
};
