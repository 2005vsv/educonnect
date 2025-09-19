import mongoose from 'mongoose';
import { Achievement, UserAchievement } from '@shared/schema';

const AchievementSchema = new mongoose.Schema<Achievement>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['BADGE', 'TROPHY', 'MILESTONE'],
    required: true 
  },
  points: { type: Number, required: true, min: 1 },
  icon: { type: String, required: true },
  requirements: { type: Map, of: mongoose.Schema.Types.Mixed },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true
});

const UserAchievementSchema = new mongoose.Schema<UserAchievement>({
  userId: { type: String, required: true, ref: 'User' },
  achievementId: { type: String, required: true, ref: 'Achievement' },
  earnedAt: { type: Date, default: Date.now },
}, {
  timestamps: true
});

export const AchievementModel = mongoose.model<Achievement>('Achievement', AchievementSchema);
export const UserAchievementModel = mongoose.model<UserAchievement>('UserAchievement', UserAchievementSchema);
