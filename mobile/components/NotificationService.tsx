import { useEffect, useRef } from 'react';
import { Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

// Configure how notifications should be handled when received
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function NotificationService() {
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    registerForPushNotificationsAsync();

    // Listen for incoming notifications
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
      // Handle notification received while app is open
    });

    // Listen for user interactions with notifications
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      const notificationData = response.notification.request.content.data;
      
      // Handle notification tap - you could navigate to specific screens here
      if (notificationData.type === 'fee_reminder') {
        // Navigate to fees screen
      } else if (notificationData.type === 'book_due') {
        // Navigate to library screen
      } else if (notificationData.type === 'exam_reminder') {
        // Navigate to exams screen
      }
    });

    // Schedule some sample notifications
    scheduleInitialNotifications();

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  const registerForPushNotificationsAsync = async () => {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Push notifications are disabled. Enable them in settings to receive important updates.'
        );
        return;
      }

      // Get push notification token
      const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
      
      if (!projectId) {
        console.warn('Project ID not found');
        return;
      }

      try {
        const pushTokenString = (await Notifications.getExpoPushTokenAsync({
          projectId,
        })).data;
        console.log('Push token:', pushTokenString);
        
        // In a real app, you'd send this token to your server
        // to enable push notifications for this device
        
      } catch (error) {
        console.log('Error getting push token:', error);
      }
    } else {
      Alert.alert('Push notifications only work on physical devices');
    }
  };

  const scheduleInitialNotifications = async () => {
    // Cancel any existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();

    // Schedule fee reminder notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Fee Payment Reminder 💳',
        body: 'Your tuition fee payment is due in 3 days. Avoid late fees by paying now!',
        data: { 
          type: 'fee_reminder',
          feeId: 'fee_123',
          amount: 15000 
        },
        sound: 'default',
      },
      trigger: {
        seconds: 10, // Show after 10 seconds for demo
      },
    });

    // Schedule library book due notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Library Book Due 📚',
        body: 'Your book "Data Structures" is due for return tomorrow. Avoid fines by returning on time!',
        data: { 
          type: 'book_due',
          bookId: 'book_456',
          title: 'Data Structures' 
        },
        sound: 'default',
      },
      trigger: {
        seconds: 30, // Show after 30 seconds for demo
      },
    });

    // Schedule exam reminder notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Upcoming Exam 📝',
        body: 'Your Data Structures exam is scheduled for tomorrow at 9:00 AM. Good luck!',
        data: { 
          type: 'exam_reminder',
          examId: 'exam_789',
          subject: 'Data Structures' 
        },
        sound: 'default',
      },
      trigger: {
        seconds: 60, // Show after 1 minute for demo
      },
    });

    // Schedule achievement notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Achievement Unlocked! 🏆',
        body: 'Congratulations! You earned the "Perfect Attendance" badge. Keep it up!',
        data: { 
          type: 'achievement',
          achievementId: 'achievement_001',
          name: 'Perfect Attendance' 
        },
        sound: 'default',
      },
      trigger: {
        seconds: 90, // Show after 1.5 minutes for demo
      },
    });
  };

  // This component doesn't render anything
  return null;
}

// Utility functions for scheduling specific notifications
export const scheduleNotification = async (
  title: string,
  body: string,
  data: any,
  triggerDate: Date
) => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: 'default',
    },
    trigger: triggerDate,
  });
};

export const cancelNotification = async (identifier: string) => {
  await Notifications.cancelScheduledNotificationAsync(identifier);
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
