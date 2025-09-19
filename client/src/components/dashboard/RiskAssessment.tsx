import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartPie } from "lucide-react";

interface AnalyticsData {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  gpaScore: number;
  attendanceScore: number;
  feeStatus: 'CURRENT' | 'OVERDUE' | 'PARTIAL';
  recommendations: string[];
}

export function RiskAssessment() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics/score"],
  });

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'LOW':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'HIGH':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getScoreColor = (score: number, isAttendance: boolean = false) => {
    if (isAttendance) {
      return score >= 90 ? 'text-green-600' : score >= 75 ? 'text-yellow-600' : 'text-red-600';
    }
    return score >= 8.0 ? 'text-green-600' : score >= 6.0 ? 'text-yellow-600' : 'text-red-600';
  };

  if (isLoading) {
    return (
      <Card className="rounded-xl border shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChartPie className="h-5 w-5" />
            Academic Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl border shadow-sm" data-testid="risk-assessment-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ChartPie className="h-5 w-5" />
            Academic Risk Assessment
          </CardTitle>
          <div className="p-2 bg-green-500/10 rounded-lg">
            <ChartPie className="h-5 w-5 text-green-500" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {analytics ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current Risk Level</span>
              <Badge 
                className={getRiskColor(analytics.riskLevel)}
                data-testid="risk-level-badge"
              >
                {analytics.riskLevel} Risk
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>GPA Score</span>
                <span className={getScoreColor(analytics.gpaScore)} data-testid="gpa-score">
                  Excellent ({analytics.gpaScore}/10)
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Attendance</span>
                <span className={getScoreColor(analytics.attendanceScore, true)} data-testid="attendance-score">
                  Good ({analytics.attendanceScore}%)
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Fee Status</span>
                <span className={analytics.feeStatus === 'CURRENT' ? 'text-green-600' : 'text-yellow-600'} data-testid="fee-status">
                  {analytics.feeStatus === 'CURRENT' ? 'Current' : 'Pending'}
                </span>
              </div>
            </div>
            
            <div className="pt-2">
              <h4 className="text-sm font-medium mb-2">Recommendations:</h4>
              <div className="space-y-1">
                {analytics.recommendations.map((recommendation, index) => (
                  <p key={index} className="text-sm text-muted-foreground" data-testid={`recommendation-${index}`}>
                    • {recommendation}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">Unable to load analytics data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
