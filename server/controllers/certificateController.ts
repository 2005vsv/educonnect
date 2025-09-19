import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';
import { createHash } from 'crypto';
import QRCode from 'qrcode';

export const getCertificates = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const certificates = await storage.getCertificatesByUser(req.user!.id);
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch certificates" });
  }
};

export const issueCertificate = async (req: AuthenticatedRequest, res: Response) => {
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
};

export const verifyCertificate = async (req: Request, res: Response) => {
  try {
    const { hash } = req.params;
    const foundCertificate = await storage.findCertificateByHash(hash);
    
    if (!foundCertificate) {
      return res.status(404).json({ message: "Certificate not found or invalid" });
    }
    
    res.json({
      isValid: true,
      certificate: {
        title: foundCertificate.title,
        description: foundCertificate.description,
        issueDate: foundCertificate.issueDate,
        isVerified: foundCertificate.isVerified
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to verify certificate" });
  }
};

export const getCertificateById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const certificate = await storage.getCertificateById(id);
    
    if (!certificate) {
      return res.status(404).json({ message: "Certificate not found" });
    }
    
    // Only return certificate if it belongs to the user or user is admin
    if (certificate.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: "Access denied" });
    }
    
    res.json(certificate);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch certificate" });
  }
};

export const downloadCertificate = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const certificate = await storage.getCertificateById(id);
    
    if (!certificate) {
      return res.status(404).json({ message: "Certificate not found" });
    }
    
    // Only allow download if certificate belongs to user or user is admin
    if (certificate.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: "Access denied" });
    }
    
    // In a real implementation, this would generate a PDF certificate
    // For now, return the certificate data
    res.json({
      ...certificate,
      downloadUrl: `/api/certificates/${id}/download`
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to download certificate" });
  }
};
