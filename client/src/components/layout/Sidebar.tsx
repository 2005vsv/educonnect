import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  CreditCard,
  Book,
  Bed,
  FileText,
  Briefcase,
  Award,
  Trophy,
  Shield,
} from "lucide-react";

interface SidebarItem {
  href: string;
  icon: React.ElementType;
  label: string;
  testId: string;
}

const sidebarItems: SidebarItem[] = [
  {
    href: "/",
    icon: LayoutDashboard,
    label: "Dashboard",
    testId: "nav-dashboard",
  },
  {
    href: "/fees",
    icon: CreditCard,
    label: "Fee Management",
    testId: "nav-fees",
  },
  {
    href: "/library",
    icon: Book,
    label: "Library",
    testId: "nav-library",
  },
  {
    href: "/hostel",
    icon: Bed,
    label: "Hostel",
    testId: "nav-hostel",
  },
  {
    href: "/exams",
    icon: FileText,
    label: "Examinations",
    testId: "nav-exams",
  },
  {
    href: "/placements",
    icon: Briefcase,
    label: "Placements",
    testId: "nav-placements",
  },
  {
    href: "/certificates",
    icon: Shield,
    label: "Certificates",
    testId: "nav-certificates",
  },
  {
    href: "/gamification",
    icon: Trophy,
    label: "Achievements",
    testId: "nav-gamification",
  },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border">
      <div className="p-6">
        <nav className="space-y-2">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Link key={item.href} href={item.href} data-testid={item.testId}>
                <div
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "hover:bg-sidebar-accent text-sidebar-foreground hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
