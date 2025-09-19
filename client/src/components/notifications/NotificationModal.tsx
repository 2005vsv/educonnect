import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface NotificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'success' | 'error';
}

const mockNotifications: Notification[] = [
  {
    id: "1",
    title: "Fee payment due soon",
    message: "Your tuition fee payment is due on March 31, 2024",
    time: "2 hours ago",
    type: "warning"
  },
  {
    id: "2",
    title: "Library book due for return",
    message: '"Algorithm Design" book is due for return on March 20, 2024',
    time: "5 hours ago",
    type: "info"
  },
  {
    id: "3",
    title: "New placement opportunity",
    message: "Software Engineer position available at TechCorp Solutions",
    time: "1 day ago",
    type: "success"
  },
  {
    id: "4",
    title: "Exam schedule updated",
    message: "Data Structures exam has been rescheduled to March 25, 2024",
    time: "2 days ago",
    type: "info"
  }
];

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'warning':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
    case 'success':
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
    case 'error':
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    default:
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
  }
};

export function NotificationModal({ open, onOpenChange }: NotificationModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="notification-modal">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Notifications</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              data-testid="button-close-notifications"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>
        
        <div className="space-y-3 max-h-96 overflow-y-auto" data-testid="notifications-list">
          {mockNotifications.map((notification) => (
            <div
              key={notification.id}
              className="flex items-start space-x-3 p-3 rounded-lg hover:bg-accent cursor-pointer"
              data-testid={`notification-${notification.id}`}
            >
              <div className={`w-2 h-2 rounded-full mt-2 ${
                notification.type === 'warning' ? 'bg-yellow-500' :
                notification.type === 'success' ? 'bg-green-500' :
                notification.type === 'error' ? 'bg-red-500' :
                'bg-blue-500'
              }`}></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{notification.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{notification.message}</p>
                <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="pt-3 border-t">
          <Button variant="outline" size="sm" className="w-full" data-testid="button-mark-all-read">
            Mark all as read
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
