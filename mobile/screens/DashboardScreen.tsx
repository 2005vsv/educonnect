import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Card, 
  Text, 
  Button, 
  FAB, 
  useTheme,
  Avatar,
  ProgressBar,
  Chip
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

interface DashboardScreenProps {
  navigation: any;
  route: any;
}

export default function DashboardScreen({ navigation, route }: DashboardScreenProps) {
  const theme = useTheme();
  const user = route.params?.user;

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/dashboard'],
    queryFn: async () => {
      // Mock dashboard data since API might not be fully set up
      return {
        stats: {
          gpa: user?.gpa || 8.5,
          attendance: user?.attendance || 92,
          pendingFees: 15000,
          points: user?.points || 1250
        },
        recentActivity: [
          { id: 1, text: 'Fee payment processed', time: '2h ago', type: 'success' },
          { id: 2, text: 'Book "Data Structures" borrowed', time: '5h ago', type: 'info' },
          { id: 3, text: 'Achievement unlocked', time: '1d ago', type: 'achievement' }
        ]
      };
    },
    enabled: !!user
  });

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'qr-scanner':
        navigation.navigate('QRScanner');
        break;
      case 'fees':
        Alert.alert('Fees', 'Fee management would open here');
        break;
      case 'library':
        Alert.alert('Library', 'Library section would open here');
        break;
      case 'hostel':
        Alert.alert('Hostel', 'Hostel management would open here');
        break;
      default:
        Alert.alert('Coming Soon', `${action} feature coming soon!`);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'info': return 'ℹ️';
      case 'achievement': return '🏆';
      default: return '📱';
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <Avatar.Text 
              size={48} 
              label={`${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`}
              style={{ backgroundColor: theme.colors.primary }}
            />
            <View style={styles.userDetails}>
              <Text variant="headlineSmall" style={styles.welcomeText}>
                Welcome, {user?.firstName}!
              </Text>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                {user?.studentId && `ID: ${user.studentId}`}
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.primaryContainer }]}>
              <Card.Content style={styles.statContent}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Current GPA
                </Text>
                <Text variant="displaySmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
                  {dashboardData?.stats.gpa || '0.0'}
                </Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.secondaryContainer }]}>
              <Card.Content style={styles.statContent}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Attendance
                </Text>
                <Text variant="displaySmall" style={{ color: theme.colors.secondary, fontWeight: 'bold' }}>
                  {dashboardData?.stats.attendance || 0}%
                </Text>
                <ProgressBar 
                  progress={(dashboardData?.stats.attendance || 0) / 100} 
                  color={theme.colors.secondary}
                  style={styles.progressBar}
                />
              </Card.Content>
            </Card>
          </View>

          <View style={styles.statsRow}>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.errorContainer }]}>
              <Card.Content style={styles.statContent}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Pending Fees
                </Text>
                <Text variant="titleLarge" style={{ color: theme.colors.error, fontWeight: 'bold' }}>
                  ₹{dashboardData?.stats.pendingFees.toLocaleString() || '0'}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Due: March 31
                </Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surfaceVariant }]}>
              <Card.Content style={styles.statContent}>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Points
                </Text>
                <Text variant="titleLarge" style={{ color: theme.colors.onSurface, fontWeight: 'bold' }}>
                  {dashboardData?.stats.points.toLocaleString() || '0'}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Rank: #12
                </Text>
              </Card.Content>
            </Card>
          </View>
        </div>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Quick Actions
          </Text>
          <View style={styles.quickActions}>
            <Button 
              mode="contained" 
              icon="qrcode-scan"
              onPress={() => handleQuickAction('qr-scanner')}
              style={styles.actionButton}
              contentStyle={styles.actionButtonContent}
              testID="button-qr-scanner"
            >
              Scan QR Code
            </Button>
            <Button 
              mode="outlined" 
              icon="credit-card"
              onPress={() => handleQuickAction('fees')}
              style={styles.actionButton}
              contentStyle={styles.actionButtonContent}
              testID="button-fees"
            >
              Pay Fees
            </Button>
          </View>
          <View style={styles.quickActions}>
            <Button 
              mode="outlined" 
              icon="book-open-variant"
              onPress={() => handleQuickAction('library')}
              style={styles.actionButton}
              contentStyle={styles.actionButtonContent}
              testID="button-library"
            >
              Library
            </Button>
            <Button 
              mode="outlined" 
              icon="home-variant"
              onPress={() => handleQuickAction('hostel')}
              style={styles.actionButton}
              contentStyle={styles.actionButtonContent}
              testID="button-hostel"
            >
              Hostel
            </Button>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Recent Activity
          </Text>
          <Card style={styles.activityCard}>
            <Card.Content>
              {dashboardData?.recentActivity.map((activity: any) => (
                <View key={activity.id} style={styles.activityItem}>
                  <Text style={styles.activityIcon}>{getActivityIcon(activity.type)}</Text>
                  <View style={styles.activityText}>
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
                      {activity.text}
                    </Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {activity.time}
                    </Text>
                  </View>
                </View>
              ))}
            </Card.Content>
          </Card>
        </div>

        {/* Module Cards */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Modules
          </Text>
          <View style={styles.moduleGrid}>
            {[
              { icon: '📚', title: 'Library', subtitle: '3 books borrowed', action: 'library' },
              { icon: '🏆', title: 'Achievements', subtitle: '12 badges earned', action: 'achievements' },
              { icon: '🎓', title: 'Exams', subtitle: 'Next: March 15', action: 'exams' },
              { icon: '💼', title: 'Placements', subtitle: '5 new jobs', action: 'placements' }
            ].map((module, index) => (
              <Card 
                key={index} 
                style={styles.moduleCard} 
                onPress={() => handleQuickAction(module.action)}
              >
                <Card.Content style={styles.moduleContent}>
                  <Text style={styles.moduleIcon}>{module.icon}</Text>
                  <Text variant="titleMedium" style={{ color: theme.colors.onSurface, fontWeight: 'bold' }}>
                    {module.title}
                  </Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    {module.subtitle}
                  </Text>
                </Card.Content>
              </Card>
            ))}
          </View>
        </div>
      </ScrollView>

      {/* Floating Action Button */}
      <FAB
        icon="qrcode-scan"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('QRScanner')}
        testID="fab-qr-scanner"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    paddingVertical: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  userDetails: {
    flex: 1,
  },
  welcomeText: {
    fontWeight: 'bold',
  },
  statsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    padding: 8,
  },
  progressBar: {
    marginTop: 8,
    width: '100%',
    height: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
  },
  actionButtonContent: {
    paddingVertical: 8,
  },
  activityCard: {
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  activityIcon: {
    fontSize: 20,
  },
  activityText: {
    flex: 1,
  },
  moduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  moduleCard: {
    width: '48%',
    elevation: 2,
  },
  moduleContent: {
    alignItems: 'center',
    padding: 16,
  },
  moduleIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
