import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LucideIcon } from "lucide-react";

interface QuickActionProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
  badge?: string;
  badgeColor?: string;
  isAdvanced?: boolean;
  stats?: {
    applied?: number;
    shortlisted?: number;
    issued?: number;
    verified?: number;
    badges?: number;
    points?: number;
  };
  verified?: boolean;
}

export function QuickAction({ 
  title, 
  description, 
  icon: Icon, 
  href, 
  color, 
  badge, 
  badgeColor,
  isAdvanced = false,
  stats,
  verified 
}: QuickActionProps) {
  const getColorClasses = (colorName: string) => {
    const colorMap = {
      blue: "text-blue-500 bg-blue-500/10",
      green: "text-green-500 bg-green-500/10",
      purple: "text-purple-500 bg-purple-500/10",
      orange: "text-orange-500 bg-orange-500/10",
      indigo: "text-indigo-500 bg-indigo-500/10",
      teal: "text-teal-500 bg-teal-500/10",
      yellow: "text-yellow-500 bg-yellow-500/10"
    };
    return colorMap[colorName as keyof typeof colorMap] || "text-primary bg-primary/10";
  };

  const getBadgeColorClasses = (badgeColor: string) => {
    const badgeColorMap = {
      red: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
      green: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
      blue: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      orange: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
      yellow: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
    };
    return badgeColorMap[badgeColor as keyof typeof badgeColorMap] || "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
  };

  return (
    <Link href={href}>
      <Card className="hover-lift cursor-pointer transition-all" data-testid={`quick-action-${title.toLowerCase().replace(/\s+/g, '-')}`}>
        <CardContent className="p-6">
          {isAdvanced ? (
            <div>
              {/* Advanced Card Layout */}
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${getColorClasses(color)}`}>
                  <Icon className="text-2xl" />
                </div>
                {badge && (
                  <Badge className={getBadgeColorClasses(badgeColor || "blue")}>
                    {badge}
                  </Badge>
                )}
                {verified && (
                  <div className="flex items-center space-x-1">
                    <Icon className="text-teal-500 text-sm" />
                    <span className="text-xs text-teal-600">Blockchain Verified</span>
                  </div>
                )}
              </div>
              
              <h3 className="text-lg font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{description}</p>
              
              {stats && (
                <div className="flex items-center justify-between text-sm">
                  {stats.applied !== undefined && stats.shortlisted !== undefined && (
                    <>
                      <span className="text-muted-foreground">Applied: {stats.applied}</span>
                      <span className="text-green-600 font-medium">Shortlisted: {stats.shortlisted}</span>
                    </>
                  )}
                  {stats.issued !== undefined && stats.verified !== undefined && (
                    <>
                      <span className="text-muted-foreground">Issued: {stats.issued}</span>
                      <span className="text-teal-600 font-medium">Verified: {stats.verified}</span>
                    </>
                  )}
                  {stats.badges !== undefined && stats.points !== undefined && (
                    <>
                      <span className="text-muted-foreground">Badges: {stats.badges}</span>
                      <span className="text-yellow-600 font-medium">Points: {stats.points}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-lg ${getColorClasses(color)}`}>
                <Icon className="text-xl" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
                {badge && (
                  <div className="mt-2">
                    <Badge className={getBadgeColorClasses(badgeColor || "blue")}>
                      {badge}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
