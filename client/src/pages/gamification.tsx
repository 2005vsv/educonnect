import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { Achievement, UserAchievement } from "@shared/schema";
import { 
  Trophy, 
  Star, 
  Medal, 
  Award,
  Target,
  TrendingUp,
  Crown,
  Zap,
  Gift,
  Calendar,
  Users,
  BookOpen,
  GraduationCap,
  Heart
} from "lucide-react";

interface LeaderboardEntry {
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  points: number;
  level: number;
  rank: number;
}

export default function Gamification() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("overview");

  const { data: achievements = [], isLoading: loadingAchievements } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  const { data: userAchievements = [], isLoading: loadingUserAchievements } = useQuery<UserAchievement[]>({
    queryKey: ["/api/achievements/my"],
  });

  const { data: leaderboard = [], isLoading: loadingLeaderboard } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/gamification/leaderboard"],
  });

  // Calculate user stats
  const totalPoints = user?.points || 0;
  const currentLevel = user?.level || 1;
  const pointsForNextLevel = currentLevel * 1000; // Simple calculation
  const pointsToNextLevel = pointsForNextLevel - totalPoints;
  const progressToNextLevel = (totalPoints % 1000) / 10; // Percentage

  const getAchievementIcon = (type: string) => {
    switch (type) {
      case 'BADGE': return Medal;
      case 'TROPHY': return Trophy;
      case 'MILESTONE': return Star;
      default: return Award;
    }
  };

  const getAchievementColor = (type: string) => {
    const colors = {
      BADGE: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      TROPHY: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
      MILESTONE: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
    };
    return colors[type as keyof typeof colors] || colors.BADGE;
  };

  const earnedAchievementIds = userAchievements.map(ua => ua.achievementId);
  const availableAchievements = achievements.filter(a => !earnedAchievementIds.includes(a.id));

  if (loadingAchievements || loadingUserAchievements) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-gamification-title">Achievements & Gamification</h1>
            <p className="text-muted-foreground">Track your progress, earn rewards, and compete with peers</p>
          </div>

          {/* User Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Points</p>
                    <p className="text-2xl font-bold" data-testid="text-total-points">{totalPoints.toLocaleString()}</p>
                  </div>
                  <Star className="h-8 w-8 text-chart-4" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Current Level</p>
                    <p className="text-2xl font-bold text-primary" data-testid="text-current-level">{currentLevel}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Achievements</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-achievements-count">{userAchievements.length}</p>
                  </div>
                  <Trophy className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover-lift">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Rank</p>
                    <p className="text-2xl font-bold text-chart-1" data-testid="text-rank">#12</p>
                  </div>
                  <Crown className="h-8 w-8 text-chart-1" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Level Progress */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">Level {currentLevel} Progress</h3>
                  <p className="text-sm text-muted-foreground">
                    {pointsToNextLevel > 0 ? `${pointsToNextLevel} points to Level ${currentLevel + 1}` : "Max level reached!"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-chart-4" />
                  <span className="font-semibold">{totalPoints} XP</span>
                </div>
              </div>
              
              <Progress value={progressToNextLevel} className="h-3" />
              
              <div className="flex justify-between text-sm text-muted-foreground mt-2">
                <span>Level {currentLevel}</span>
                <span>Level {currentLevel + 1}</span>
              </div>
            </CardContent>
          </Card>

          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="achievements" data-testid="tab-achievements">Achievements</TabsTrigger>
              <TabsTrigger value="leaderboard" data-testid="tab-leaderboard">Leaderboard</TabsTrigger>
              <TabsTrigger value="rewards" data-testid="tab-rewards">Rewards</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Achievements */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Recent Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userAchievements.slice(0, 3).length === 0 ? (
                      <div className="text-center py-8">
                        <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No achievements yet</p>
                        <p className="text-sm text-muted-foreground">Start participating to earn your first badge!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {userAchievements.slice(0, 3).map((userAchievement) => {
                          const achievement = achievements.find(a => a.id === userAchievement.achievementId);
                          if (!achievement) return null;
                          
                          const IconComponent = getAchievementIcon(achievement.type);
                          
                          return (
                            <div key={userAchievement.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                              <div className="p-2 bg-chart-4/10 rounded-lg">
                                <IconComponent className="h-5 w-5 text-chart-4" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium">{achievement.name}</h4>
                                <p className="text-sm text-muted-foreground">{achievement.description}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium">+{achievement.points}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(userAchievement.earnedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Activity Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Activity Stats
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-blue-500" />
                          <span>Books Read</span>
                        </div>
                        <span className="font-semibold">12</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <GraduationCap className="h-5 w-5 text-green-500" />
                          <span>Exams Completed</span>
                        </div>
                        <span className="font-semibold">8</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Calendar className="h-5 w-5 text-purple-500" />
                          <span>Perfect Attendance Days</span>
                        </div>
                        <span className="font-semibold">45</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Heart className="h-5 w-5 text-red-500" />
                          <span>Community Contributions</span>
                        </div>
                        <span className="font-semibold">6</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="achievements">
              <div className="space-y-6">
                {/* Earned Achievements */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      Earned Achievements ({userAchievements.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userAchievements.length === 0 ? (
                      <div className="text-center py-8">
                        <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium">No achievements yet</h3>
                        <p className="text-muted-foreground">Start your journey to earn your first achievement!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {userAchievements.map((userAchievement) => {
                          const achievement = achievements.find(a => a.id === userAchievement.achievementId);
                          if (!achievement) return null;
                          
                          const IconComponent = getAchievementIcon(achievement.type);
                          
                          return (
                            <div
                              key={userAchievement.id}
                              className="p-4 border border-border rounded-lg bg-gradient-to-br from-chart-4/5 to-chart-4/10"
                              data-testid={`earned-achievement-${achievement.id}`}
                            >
                              <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-chart-4/20 rounded-lg">
                                  <IconComponent className="h-6 w-6 text-chart-4" />
                                </div>
                                <Badge className={getAchievementColor(achievement.type)}>
                                  {achievement.type}
                                </Badge>
                              </div>
                              
                              <h3 className="font-semibold mb-1">{achievement.name}</h3>
                              <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                              
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium text-chart-4">+{achievement.points} points</span>
                                <span className="text-muted-foreground">
                                  {new Date(userAchievement.earnedAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Available Achievements */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      Available Achievements ({availableAchievements.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {availableAchievements.length === 0 ? (
                      <div className="text-center py-8">
                        <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-medium">All achievements unlocked!</h3>
                        <p className="text-muted-foreground">You've earned every available achievement. Great job!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {availableAchievements.map((achievement) => {
                          const IconComponent = getAchievementIcon(achievement.type);
                          
                          return (
                            <div
                              key={achievement.id}
                              className="p-4 border border-border rounded-lg opacity-75 hover:opacity-100 transition-opacity"
                              data-testid={`available-achievement-${achievement.id}`}
                            >
                              <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-muted rounded-lg">
                                  <IconComponent className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <Badge variant="outline" className={getAchievementColor(achievement.type)}>
                                  {achievement.type}
                                </Badge>
                              </div>
                              
                              <h3 className="font-semibold mb-1">{achievement.name}</h3>
                              <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                              
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">+{achievement.points} points</span>
                                <Button variant="outline" size="sm" data-testid={`button-view-${achievement.id}`}>
                                  View Details
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="leaderboard">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="h-5 w-5" />
                    Leaderboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingLeaderboard ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Mock leaderboard data */}
                      {[
                        { rank: 1, name: "Alice Johnson", points: 2450, level: 3 },
                        { rank: 2, name: "Bob Wilson", points: 2380, level: 3 },
                        { rank: 3, name: "Carol Brown", points: 2210, level: 3 },
                        { rank: 4, name: "David Lee", points: 1950, level: 2 },
                        { rank: 5, name: "Eva Martinez", points: 1840, level: 2 },
                        { rank: 6, name: "Frank Chen", points: 1720, level: 2 },
                        { rank: 7, name: "Grace Kim", points: 1650, level: 2 },
                        { rank: 8, name: "Henry Taylor", points: 1580, level: 2 },
                        { rank: 9, name: "Ivy Zhang", points: 1490, level: 1 },
                        { rank: 10, name: "Jack Smith", points: 1420, level: 1 },
                        { rank: 11, name: "Kate Anderson", points: 1350, level: 1 },
                        { rank: 12, name: `${user?.firstName} ${user?.lastName}`, points: totalPoints, level: currentLevel, isCurrentUser: true }
                      ].map((entry, index) => (
                        <div
                          key={index}
                          className={`flex items-center justify-between p-4 rounded-lg border ${
                            entry.isCurrentUser 
                              ? 'border-primary bg-primary/5' 
                              : 'border-border hover:bg-accent/50'
                          }`}
                          data-testid={`leaderboard-entry-${entry.rank}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-semibold">
                              {entry.rank <= 3 ? (
                                entry.rank === 1 ? <Crown className="h-4 w-4 text-yellow-500" /> :
                                entry.rank === 2 ? <Medal className="h-4 w-4 text-gray-400" /> :
                                <Medal className="h-4 w-4 text-amber-600" />
                              ) : (
                                entry.rank
                              )}
                            </div>
                            
                            <div>
                              <p className="font-medium">{entry.name}</p>
                              <p className="text-sm text-muted-foreground">Level {entry.level}</p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-semibold">{entry.points.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">points</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="rewards">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Mock rewards */}
                {[
                  {
                    id: 1,
                    name: "Library Priority Pass",
                    description: "Get priority access to new book releases",
                    cost: 500,
                    icon: BookOpen,
                    available: totalPoints >= 500
                  },
                  {
                    id: 2,
                    name: "Exam Hall Early Entry",
                    description: "Enter exam halls 10 minutes early",
                    cost: 1000,
                    icon: GraduationCap,
                    available: totalPoints >= 1000
                  },
                  {
                    id: 3,
                    name: "Cafeteria Discount",
                    description: "10% discount on all cafeteria purchases",
                    cost: 750,
                    icon: Gift,
                    available: totalPoints >= 750
                  },
                  {
                    id: 4,
                    name: "Study Room Reservation",
                    description: "Reserve study rooms for up to 3 hours",
                    cost: 1500,
                    icon: Users,
                    available: totalPoints >= 1500
                  },
                  {
                    id: 5,
                    name: "Career Counseling Session",
                    description: "One-on-one career guidance session",
                    cost: 2000,
                    icon: Target,
                    available: totalPoints >= 2000
                  },
                  {
                    id: 6,
                    name: "Campus Event VIP Access",
                    description: "VIP access to all campus events",
                    cost: 3000,
                    icon: Star,
                    available: totalPoints >= 3000
                  }
                ].map((reward) => {
                  const IconComponent = reward.icon;
                  
                  return (
                    <Card key={reward.id} className="hover-lift" data-testid={`reward-card-${reward.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className={`p-3 rounded-lg ${reward.available ? 'bg-primary/10' : 'bg-muted'}`}>
                            <IconComponent className={`h-6 w-6 ${reward.available ? 'text-primary' : 'text-muted-foreground'}`} />
                          </div>
                          {reward.available && (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                              Available
                            </Badge>
                          )}
                        </div>
                        
                        <h3 className="font-semibold mb-2">{reward.name}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{reward.description}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-chart-4" />
                            <span className="font-semibold">{reward.cost}</span>
                          </div>
                          
                          <Button
                            variant={reward.available ? "default" : "outline"}
                            size="sm"
                            disabled={!reward.available}
                            data-testid={`button-redeem-${reward.id}`}
                          >
                            {reward.available ? "Redeem" : "Locked"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
