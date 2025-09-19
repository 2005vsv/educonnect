import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  subtitle: string;
  color: string;
  progress?: number;
}

export function StatsCard({ title, value, icon: Icon, subtitle, color, progress }: StatsCardProps) {
  return (
    <Card className="hover-lift" data-testid={`stats-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className={`text-2xl font-bold ${color}`} data-testid={`value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {value}
            </p>
          </div>
          <div className="p-3 bg-primary/10 rounded-lg">
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
        </div>
        {progress !== undefined && (
          <div className="mt-4">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={`${color.includes('chart-2') ? 'bg-chart-2' : 'bg-primary'} h-2 rounded-full progress-bar`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        )}
        <div className="mt-4">
          <span className="text-sm text-muted-foreground">{subtitle}</span>
        </div>
      </CardContent>
    </Card>
  );
}
