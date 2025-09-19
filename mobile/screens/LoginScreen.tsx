import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  TextInput, 
  Button, 
  Card, 
  Text, 
  useTheme,
  ActivityIndicator 
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginScreenProps {
  navigation: any;
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const baseUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Login failed');
      }

      return response.json();
    },
    onSuccess: (user) => {
      Alert.alert('Success', `Welcome back, ${user.firstName}!`);
      navigation.replace('Dashboard', { user });
    },
    onError: (error: Error) => {
      Alert.alert('Login Failed', error.message);
    },
  });

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    loginMutation.mutate({ email: email.trim(), password });
  };

  const handleGuestLogin = () => {
    // Demo login with pre-seeded student credentials
    loginMutation.mutate({ 
      email: 'john.doe@student.edu', 
      password: 'password123' 
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
            Student Portal
          </Text>
          <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onBackground }]}>
            Your unified academic companion
          </Text>
        </View>

        {/* Login Form */}
        <Card style={styles.card}>
          <Card.Content style={styles.cardContent}>
            <Text variant="headlineMedium" style={[styles.formTitle, { color: theme.colors.onSurface }]}>
              Welcome Back
            </Text>
            <Text variant="bodyMedium" style={[styles.formSubtitle, { color: theme.colors.onSurfaceVariant }]}>
              Sign in to access your dashboard
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                left={<TextInput.Icon icon="email" />}
                style={styles.input}
                testID="input-email"
              />

              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                secureTextEntry={!showPassword}
                autoComplete="password"
                left={<TextInput.Icon icon="lock" />}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off" : "eye"}
                    onPress={() => setShowPassword(!showPassword)}
                  />
                }
                style={styles.input}
                testID="input-password"
              />
            </View>

            <View style={styles.buttonContainer}>
              <Button
                mode="contained"
                onPress={handleLogin}
                disabled={loginMutation.isPending}
                style={styles.loginButton}
                contentStyle={styles.buttonContent}
                testID="button-login"
              >
                {loginMutation.isPending ? (
                  <ActivityIndicator color={theme.colors.onPrimary} />
                ) : (
                  'Sign In'
                )}
              </Button>

              <Button
                mode="outlined"
                onPress={handleGuestLogin}
                disabled={loginMutation.isPending}
                style={styles.guestButton}
                contentStyle={styles.buttonContent}
                testID="button-guest-login"
              >
                Demo Login
              </Button>
            </View>

            <Text variant="bodySmall" style={[styles.demoText, { color: theme.colors.onSurfaceVariant }]}>
              Demo credentials: john.doe@student.edu / password123
            </Text>
          </Card.Content>
        </Card>

        {/* Features */}
        <View style={styles.features}>
          <Text variant="titleMedium" style={[styles.featuresTitle, { color: theme.colors.onBackground }]}>
            Access Everything You Need
          </Text>
          
          <View style={styles.featureGrid}>
            {[
              { icon: 'book-open-variant', title: 'Library', desc: 'Books & QR Scanner' },
              { icon: 'home-variant', title: 'Hostel', desc: 'Room Management' },
              { icon: 'trophy', title: 'Achievements', desc: 'Points & Badges' },
              { icon: 'shield-check', title: 'Certificates', desc: 'Blockchain Verified' }
            ].map((feature, index) => (
              <View key={index} style={[styles.featureCard, { backgroundColor: theme.colors.surfaceVariant }]}>
                <Text style={[styles.featureIcon, { color: theme.colors.primary }]}>
                  {/* Icon would be rendered here */}
                  📱
                </Text>
                <Text variant="labelLarge" style={[styles.featureTitle, { color: theme.colors.onSurface }]}>
                  {feature.title}
                </Text>
                <Text variant="bodySmall" style={[styles.featureDesc, { color: theme.colors.onSurfaceVariant }]}>
                  {feature.desc}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 32,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    marginBottom: 32,
    elevation: 4,
  },
  cardContent: {
    padding: 24,
  },
  formTitle: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  formSubtitle: {
    marginBottom: 24,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'transparent',
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 16,
  },
  loginButton: {
    borderRadius: 8,
  },
  guestButton: {
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  demoText: {
    textAlign: 'center',
    fontStyle: 'italic',
  },
  features: {
    alignItems: 'center',
  },
  featuresTitle: {
    marginBottom: 16,
    fontWeight: 'bold',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  featureCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  featureIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  featureTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  featureDesc: {
    textAlign: 'center',
  },
});
