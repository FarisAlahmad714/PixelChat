import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { ContentFilter } from '../utils/contentFilter';

export default function ContentPolicy() {
  const { theme } = useTheme();

  const PolicySection = ({ title, children, icon }) => (
    <View style={{
      backgroundColor: theme.secondary,
      borderRadius: 20,
      padding: 20,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: theme.border
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
        <Text style={{ fontSize: 24, marginRight: 12 }}>{icon}</Text>
        <Text style={{ 
          fontSize: 18, 
          fontWeight: '700', 
          color: theme.text,
          letterSpacing: -0.3
        }}>
          {title}
        </Text>
      </View>
      {children}
    </View>
  );

  const GuidelineItem = ({ text }) => (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
      <Text style={{ color: theme.accent, fontSize: 16, marginRight: 12, marginTop: 2 }}>•</Text>
      <Text style={{ 
        fontSize: 15, 
        color: theme.textSecondary,
        lineHeight: 22,
        flex: 1
      }}>
        {text}
      </Text>
    </View>
  );

  const guidelines = ContentFilter.getContentGuidelines();

  return (
    <View style={{ flex: 1, backgroundColor: theme.primary }}>
      <StatusBar barStyle={theme.statusBarStyle} />
      
      {/* Header */}
      <View style={{
        backgroundColor: theme.secondary,
        paddingTop: 80,
        paddingBottom: 30,
        paddingHorizontal: 30,
        borderBottomWidth: 1,
        borderBottomColor: theme.border
      }}>
        <Text style={{ 
          fontSize: 36, 
          fontWeight: '800', 
          color: theme.text, 
          textAlign: 'center',
          letterSpacing: -1
        }}>
          Content Policy
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          textAlign: 'center', 
          marginTop: 8,
          fontWeight: '400'
        }}>
          Community guidelines for safe editing
        </Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }} 
        contentContainerStyle={{ 
          padding: 24,
          paddingBottom: 100
        }}
        showsVerticalScrollIndicator={false}
      >
        <PolicySection title="Acceptable Content" icon="✅">
          <Text style={{ 
            fontSize: 15, 
            color: theme.textSecondary,
            lineHeight: 24,
            marginBottom: 16
          }}>
            PixelChat is designed for creative photo editing. We welcome:
          </Text>
          <GuidelineItem text="Personal photos and selfies" />
          <GuidelineItem text="Landscape and nature photography" />
          <GuidelineItem text="Product and commercial photography" />
          <GuidelineItem text="Artistic and creative projects" />
          <GuidelineItem text="Family and social photos" />
          <GuidelineItem text="Professional headshots and portraits" />
        </PolicySection>

        <PolicySection title="Prohibited Content" icon="❌">
          <Text style={{ 
            fontSize: 15, 
            color: theme.textSecondary,
            lineHeight: 24,
            marginBottom: 16
          }}>
            The following content is not allowed on PixelChat:
          </Text>
          {guidelines.map((guideline, index) => (
            <GuidelineItem key={index} text={guideline} />
          ))}
        </PolicySection>

        <PolicySection title="Automated Detection" icon="🤖">
          <Text style={{ 
            fontSize: 15, 
            color: theme.textSecondary,
            lineHeight: 24,
            marginBottom: 16
          }}>
            We use AI-powered content detection to automatically screen images for inappropriate content before processing.
          </Text>
          <GuidelineItem text="Images are scanned before AI editing begins" />
          <GuidelineItem text="Flagged content is blocked with an explanation" />
          <GuidelineItem text="No inappropriate images are sent to our AI systems" />
          <GuidelineItem text="Your privacy is maintained throughout the screening process" />
        </PolicySection>

        <PolicySection title="Reporting & Appeals" icon="🔍">
          <Text style={{ 
            fontSize: 15, 
            color: theme.textSecondary,
            lineHeight: 24,
            marginBottom: 16
          }}>
            If you believe your content was incorrectly flagged:
          </Text>
          <GuidelineItem text="Contact our support team with details" />
          <GuidelineItem text="Provide context about your image" />
          <GuidelineItem text="We'll review your case within 24 hours" />
          <GuidelineItem text="Appeals are handled by human reviewers" />
        </PolicySection>

        <View style={{
          backgroundColor: theme.accent + '20',
          borderRadius: 16,
          padding: 20,
          borderWidth: 1,
          borderColor: theme.accent + '40',
          marginTop: 20
        }}>
          <Text style={{
            fontSize: 16,
            fontWeight: '600',
            color: theme.accent,
            textAlign: 'center',
            marginBottom: 8
          }}>
            🛡️ Safe Creative Space
          </Text>
          <Text style={{
            fontSize: 14,
            color: theme.text,
            textAlign: 'center',
            lineHeight: 20
          }}>
            Our content policies help maintain a safe, creative environment for all users to edit their photos responsibly.
          </Text>
        </View>
      </ScrollView>

      {/* Back Button */}
      <View style={{ 
        padding: 24, 
        backgroundColor: theme.primary,
        borderTopWidth: 1,
        borderTopColor: theme.border
      }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.accent,
            padding: 18,
            borderRadius: 16,
            alignItems: 'center',
            shadowColor: theme.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 8
          }}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Text style={{ 
            color: 'white', 
            fontSize: 16, 
            fontWeight: '700' 
          }}>
            ← Back to Home
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}