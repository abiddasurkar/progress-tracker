import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './auth-context';

export default function LoginScreen() {
  const { signIn, isLoading } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to Tasks</Text>
          <Text style={styles.subtitle}>
            Organize your life, one task at a time
          </Text>
        </View>

        {/* Illustration/Icon */}
        <View style={styles.illustrationContainer}>
          <Ionicons name="checkmark-done-circle" size={120} color="#10B981" />
        </View>

        {/* Features */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <Text style={styles.featureText}>Organize tasks by categories</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="time" size={24} color="#5BA3F5" />
            <Text style={styles.featureText}>Track your progress</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="cloud" size={24} color="#B794F6" />
            <Text style={styles.featureText}>Sync across devices</Text>
          </View>
        </View>

        {/* Sign In Button */}
        <TouchableOpacity
          style={[styles.signInButton, isLoading && styles.signInButtonDisabled]}
          onPress={signIn}
          disabled={isLoading}
          accessibilityLabel="Sign in with Google"
        >
          <Image
            source={{ uri: 'https://developers.google.com/identity/images/g-logo.png' }}
            style={styles.googleLogo}
          />
          <Text style={styles.signInButtonText}>
            {isLoading ? 'Signing In...' : 'Continue with Google'}
          </Text>
        </TouchableOpacity>

        {/* Privacy Note */}
        <Text style={styles.privacyText}>
          We never store your personal data on our servers.{'\n'}
          Everything stays securely on your device.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  features: {
    marginBottom: 40,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  featureText: {
    fontSize: 16,
    color: '#CBD5E1',
    marginLeft: 12,
    fontWeight: '500',
  },
  signInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  signInButtonDisabled: {
    opacity: 0.6,
  },
  googleLogo: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  signInButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  privacyText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
  },
});