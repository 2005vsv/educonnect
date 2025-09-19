import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { QuickAction } from "@/components/dashboard/QuickAction";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { RiskAssessment } from "@/components/dashboard/RiskAssessment";
import { ChatbotIntegration } from "@/components/dashboard/ChatbotIntegration";
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Star,
  CreditCard,
  Book,
  Bed,
  FileText,
  Briefcase,
  Award,
  Shield
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  const stats = [
    {
      title: "Current GPA",
      value: user.gpa?.toString() || "0.0",
      icon: TrendingUp,
      subtitle: "+0.2 from last semester",
      color: "text-primary"
    },
    {
      title: "Attendance", 
      value: `${user.attendance || 0}%`,
      icon: Calendar,
      subtitle: "92% completion rate",
      color: "text-chart-2",
      progress: user.attendance || 0
    },
    {
      title: "Pending Fees",
      value: "₹15,000",
      icon: DollarSign,
      subtitle: "Due: March 31, 2024",
      color: "text-chart-1"
    },
    {
      title: "Achievement Points",
      value: user.points?.toString() || "0",
      icon: Star,
      subtitle: `Rank: #12 in class`,
      color: "text-chart-4"
    }
  ];

  const quickActions = [
    {
      title: "Pay Fees",
      description: "View dues and make payments",
      icon: CreditCard,
      href: "/fees",
      color: "blue",
      badge: "Due Soon",
      badgeColor: "red"
    },
    {
      title: "Library",
      description: "Browse and borrow books", 
      icon: Book,
      href: "/library",
      color: "green",
      badge: "3 Books Borrowed",
      badgeColor: "green"
    },
    {
      title: "Hostel",
      description: "Room allocation & requests",
      icon: Bed,
      href: "/hostel",
      color: "purple",
      badge: "Room 205-A",
      badgeColor: "blue"
    },
    {
      title: "Exams",
      description: "Schedule and results",
      icon: FileText,
      href: "/exams",
      color: "orange",
      badge: "Next: March 15",
      badgeColor: "orange"
    }
  ];

  const advancedFeatures = [
    {
      title: "Placements",
      description: "Job opportunities and applications",
      icon: Briefcase,
      href: "/placements",
      color: "indigo",
      stats: { applied: 12, shortlisted: 3 },
      badge: "5 New Jobs"
    },
    {
      title: "Certificates", 
      description: "Digital credentials with QR verification",
      icon: Shield,
      href: "/certificates",
      color: "teal",
      stats: { issued: 8, verified: 8 },
      verified: true
    },
    {
      title: "Achievements",
      description: "Points, badges, and leaderboards",
      icon: Award,
      href: "/gamification", 
      color: "yellow",
      stats: { badges: 12, points: user.points || 0 },
      badge: `Level ${user.level || 1}`
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {/* Dashboard Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-welcome">
              Welcome back, {user.firstName}!
            </h1>
            <p className="text-muted-foreground text-lg">
              Here's what's happening with your academic journey
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <StatsCard key={index} {...stat} />
            ))}
          </div>

          {/* Quick Actions & Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Quick Actions */}
            <div className="lg:col-span-2">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quickActions.map((action, index) => (
                  <QuickAction key={index} {...action} />
                ))}
              </div>
            </div>

            {/* Recent Activities */}
            <div className="lg:col-span-1">
              <RecentActivity />
            </div>
          </div>

          {/* Advanced Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {advancedFeatures.map((feature, index) => (
              <QuickAction
                key={index}
                {...feature}
                isAdvanced={true}
              />
            ))}
          </div>

          {/* Analytics & Risk Assessment */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RiskAssessment />
            <ChatbotIntegration />
          </div>
        </main>
      </div>
    </div>
  );
}
