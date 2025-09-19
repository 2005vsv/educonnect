import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

export const getAllJobs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const jobs = await storage.getAllJobs();
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch jobs" });
  }
};

export const createJob = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const getJobById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const jobs = await storage.getAllJobs();
    const job = jobs.find(j => j.id === id);
    
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch job" });
  }
};

export const applyForJob = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const applicationSchema = z.object({
      coverLetter: z.string().optional(),
      resumeUrl: z.string().url().optional()
    });

    const applicationData = applicationSchema.parse(req.body);
    
    // This would need job application implementation in storage
    // For now return success
    res.status(201).json({
      id: `app_${Date.now()}`,
      userId: req.user!.id,
      jobId: id,
      status: 'APPLIED',
      appliedAt: new Date(),
      ...applicationData
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ message: "Failed to apply for job" });
  }
};

export const getMyApplications = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // This would need job application implementation in storage
    // For now return empty array
    res.json([]);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch applications" });
  }
};

export const searchJobs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { query, type, location } = req.query;
    const jobs = await storage.getAllJobs();
    
    let filteredJobs = jobs;
    
    if (query) {
      filteredJobs = filteredJobs.filter(job => 
        job.title.toLowerCase().includes(query.toString().toLowerCase()) ||
        job.company.toLowerCase().includes(query.toString().toLowerCase()) ||
        job.description.toLowerCase().includes(query.toString().toLowerCase())
      );
    }
    
    if (type) {
      filteredJobs = filteredJobs.filter(job => job.type === type);
    }
    
    if (location) {
      filteredJobs = filteredJobs.filter(job => 
        job.location.toLowerCase().includes(location.toString().toLowerCase())
      );
    }
    
    res.json(filteredJobs);
  } catch (error) {
    res.status(500).json({ message: "Failed to search jobs" });
  }
};
