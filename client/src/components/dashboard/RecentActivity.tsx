import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Activity {
  id: string;
  message: string;
  time: string;
  color: string;
}

const mockActivities: Activity[] = [
  {
    id: "1",
    message: "Fee payment processed",
    time: "2 hours ago",
    color: "bg-primary"
  },
  {
    id: "2", 
    message: 'Book "Data Structures" returned',
    time: "5 hours ago",
    color: "bg-chart-2"
  },
  {
    id: "3",
    message: "Assignment submitted",
    time: "1 day ago",
    color: "bg-chart-1"
  },
  {
    id: "4",
    message: "Achievement unlocked: Perfect Attendance",
    time: "2 days ago",
    color: "bg-chart-4"
  }
];

export function RecentActivity() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
      <Card className="rounded-xl border shadow-sm" data-testid="recent-activity-card">
        <CardContent className="p-6">
          <div className="space-y-4">
            {mockActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3" data-testid={`activity-${activity.id}`}>
                <div className={`w-2 h-2 ${activity.color} rounded-full mt-2`}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.message}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
