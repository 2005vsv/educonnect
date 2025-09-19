import mongoose from 'mongoose';
import { Job, JobApplication } from '@shared/schema';

const JobSchema = new mongoose.Schema<Job>({
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  salary: { type: String, required: true },
  location: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['FULL_TIME', 'PART_TIME', 'INTERNSHIP'],
    required: true 
  },
  applicationDeadline: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  postedBy: { type: String, required: true },
}, {
  timestamps: true
});

const JobApplicationSchema = new mongoose.Schema<JobApplication>({
  userId: { type: String, required: true, ref: 'User' },
  jobId: { type: String, required: true, ref: 'Job' },
  status: { 
    type: String, 
    enum: ['APPLIED', 'SHORTLISTED', 'INTERVIEWED', 'SELECTED', 'REJECTED'],
    default: 'APPLIED'
  },
  appliedAt: { type: Date, default: Date.now },
  resumeUrl: { type: String },
  coverLetter: { type: String },
}, {
  timestamps: true
});

export const JobModel = mongoose.model<Job>('Job', JobSchema);
export const JobApplicationModel = mongoose.model<JobApplication>('JobApplication', JobApplicationSchema);
