import { Request, Response } from 'express';
import { storage } from '../storage';
import { AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

export const getAllAchievements = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const achievements = await storage.getAllAchievements();
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch achievements" });
  }
};

export const getUserAchievements = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userAchievements = await storage.getUserAchievements(req.user!.id);
    const achievementsWithDetails = await Promise.all(
      userAchievements.map(async (ua) => {
        const achievements = await storage.getAllAchievements();
        const details = achievements.find(a => a.id === ua.achievementId);
        return { ...ua, achievement: details };
      })
    );
    res.json(achievementsWithDetails);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user achievements" });
  }
};

export const unlockAchievement = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { achievementId } = req.params;
    
    // Check if user already has this achievement
    const userAchievements = await storage.getUserAchievements(req.user!.id);
    const alreadyUnlocked = userAchievements.find(ua => ua.achievementId === achievementId);
    
    if (alreadyUnlocked) {
      return res.status(400).json({ message: "Achievement already unlocked" });
    }
    
    const userAchievement = await storage.createUserAchievement({
      userId: req.user!.id,
      achievementId,
      earnedAt: new Date()
    });
    
    // Update user points
    const achievements = await storage.getAllAchievements();
    const achievement = achievements.find(a => a.id === achievementId);
    
    if (achievement) {
      const currentUser = req.user!;
      await storage.updateUser(currentUser.id, {
        points: currentUser.points + achievement.points
      });
    }
    
    res.status(201).json(userAchievement);
  } catch (error) {
    res.status(500).json({ message: "Failed to unlock achievement" });
  }
};

export const getLeaderboard = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // This would need to be implemented in storage to get all users sorted by points
    // For now, return mock leaderboard data
    const mockLeaderboard = [
      {
        userId: req.user!.id,
        username: req.user!.username,
        firstName: req.user!.firstName,
        lastName: req.user!.lastName,
        points: req.user!.points,
        level: req.user!.level,
        rank: 1
      }
    ];
    
    res.json(mockLeaderboard);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
};

export const getUserStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userAchievements = await storage.getUserAchievements(req.user!.id);
    const achievements = await storage.getAllAchievements();
    
    const stats = {
      totalPoints: req.user!.points,
      level: req.user!.level,
      totalAchievements: userAchievements.length,
      availableAchievements: achievements.length,
      recentAchievements: userAchievements
        .sort((a, b) => b.earnedAt.getTime() - a.earnedAt.getTime())
        .slice(0, 5)
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user stats" });
  }
};

export const createAchievement = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ message: "Only admins can create achievements" });
    }
    
    const achievementSchema = z.object({
      name: z.string(),
      description: z.string(),
      type: z.enum(['BADGE', 'TROPHY', 'MILESTONE']),
      points: z.number().positive(),
      icon: z.string(),
      requirements: z.record(z.any())
    });

    const achievementData = achievementSchema.parse(req.body);
    
    // This would need to be implemented in storage
    res.status(201).json({
      id: `ach_${Date.now()}`,
      ...achievementData,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation failed", errors: error.errors });
    }
    res.status(500).json({ message: "Failed to create achievement" });
  }
};
