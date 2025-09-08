import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function TermsOfService() {
  const { theme } = useTheme();

  const Section = ({ title, children }) => (
    <View style={{ marginBottom: 24 }}>
      <Text style={{ 
        fontSize: 18, 
        fontWeight: '700', 
        color: theme.text,
        marginBottom: 12,
        letterSpacing: -0.3
      }}>
        {title}
      </Text>
      {children}
    </View>
  );

  const Paragraph = ({ children }) => (
    <Text style={{ 
      fontSize: 15, 
      color: theme.textSecondary,
      lineHeight: 24,
      marginBottom: 12
    }}>
      {children}
    </Text>
  );

  const contactSupport = () => {
    Linking.openURL('mailto:support@pixelchat.app?subject=Terms of Service Inquiry');
  };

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
          Terms of Service
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          textAlign: 'center', 
          marginTop: 8,
          fontWeight: '400'
        }}>
          Usage guidelines and policies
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
        <Text style={{ 
          fontSize: 14, 
          color: theme.textTertiary,
          marginBottom: 24,
          fontStyle: 'italic'
        }}>
          Last updated: {new Date().toLocaleDateString()}
        </Text>

        <Section title="1. Acceptance of Terms">
          <Paragraph>
            By downloading, installing, or using PixelChat, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the app.
          </Paragraph>
        </Section>

        <Section title="2. Description of Service">
          <Paragraph>
            PixelChat is an AI-powered photo editing application that allows users to edit images through natural language conversations with artificial intelligence.
          </Paragraph>
          <Paragraph>
            The service uses advanced AI technology developed by Mithril Labs LLC to process and edit your photos based on your instructions.
          </Paragraph>
        </Section>

        <Section title="3. User Responsibilities">
          <Paragraph>
            You are responsible for:
          </Paragraph>
          <Paragraph>
            • Only uploading photos you own or have permission to edit
          </Paragraph>
          <Paragraph>
            • Not uploading illegal, harmful, or inappropriate content
          </Paragraph>
          <Paragraph>
            • Respecting others' intellectual property rights
          </Paragraph>
          <Paragraph>
            • Using the service for lawful purposes only
          </Paragraph>
          <Paragraph>
            • Maintaining the security of your device and account
          </Paragraph>
        </Section>

        <Section title="4. Prohibited Content">
          <Paragraph>
            You may not upload or process:
          </Paragraph>
          <Paragraph>
            • Images containing nudity, violence, or illegal activities
          </Paragraph>
          <Paragraph>
            • Content that violates others' privacy or rights
          </Paragraph>
          <Paragraph>
            • Copyrighted material without permission
          </Paragraph>
          <Paragraph>
            • Content intended to harm, harass, or deceive others
          </Paragraph>
          <Paragraph>
            • Malicious code or harmful software
          </Paragraph>
        </Section>

        <Section title="5. Subscription and Billing">
          <Paragraph>
            • Free tier: Limited to 3 edits per day
          </Paragraph>
          <Paragraph>
            • Premium subscriptions provide additional usage limits
          </Paragraph>
          <Paragraph>
            • Subscriptions auto-renew unless cancelled
          </Paragraph>
          <Paragraph>
            • Refunds are subject to App Store policies
          </Paragraph>
          <Paragraph>
            • Usage limits reset according to your subscription plan
          </Paragraph>
        </Section>

        <Section title="6. Intellectual Property">
          <Paragraph>
            • You retain ownership of photos you upload
          </Paragraph>
          <Paragraph>
            • PixelChat and its technology remain our property
          </Paragraph>
          <Paragraph>
            • AI-generated edits are provided as-is without warranty
          </Paragraph>
          <Paragraph>
            • You may use edited photos for personal or commercial purposes
          </Paragraph>
        </Section>

        <Section title="7. Privacy and Data">
          <Paragraph>
            Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your information.
          </Paragraph>
          <Paragraph>
            Photos are processed by Google's AI service and are not permanently stored by PixelChat.
          </Paragraph>
        </Section>

        <Section title="8. Service Availability">
          <Paragraph>
            • We strive for high availability but cannot guarantee 100% uptime
          </Paragraph>
          <Paragraph>
            • The service depends on third-party AI providers
          </Paragraph>
          <Paragraph>
            • We may temporarily suspend service for maintenance
          </Paragraph>
          <Paragraph>
            • AI results may vary and are not guaranteed to meet expectations
          </Paragraph>
        </Section>

        <Section title="9. Limitation of Liability">
          <Paragraph>
            PixelChat is provided "as-is" without warranties. We are not liable for:
          </Paragraph>
          <Paragraph>
            • Loss or corruption of your photos or data
          </Paragraph>
          <Paragraph>
            • Unsatisfactory AI editing results
          </Paragraph>
          <Paragraph>
            • Service interruptions or downtime
          </Paragraph>
          <Paragraph>
            • Third-party actions or services
          </Paragraph>
        </Section>

        <Section title="10. Termination">
          <Paragraph>
            We may terminate or suspend access to the service for violations of these terms, illegal activity, or other reasonable cause.
          </Paragraph>
          <Paragraph>
            You may terminate your use of the service at any time by deleting the app.
          </Paragraph>
        </Section>

        <Section title="11. Changes to Terms">
          <Paragraph>
            We may update these terms as needed. Significant changes will be communicated through the app. Continued use constitutes acceptance of updated terms.
          </Paragraph>
        </Section>

        <Section title="12. Contact Information">
          <TouchableOpacity
            style={{
              backgroundColor: theme.accent + '20',
              padding: 16,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: theme.accent + '40',
              marginTop: 8
            }}
            onPress={contactSupport}
            activeOpacity={0.7}
          >
            <Text style={{
              color: theme.accent,
              fontSize: 16,
              fontWeight: '600',
              textAlign: 'center'
            }}>
              📧 Contact Support
            </Text>
          </TouchableOpacity>
          <Paragraph>
            For questions about these terms, contact us at support@pixelchat.app
          </Paragraph>
        </Section>

        <View style={{
          backgroundColor: theme.secondary,
          padding: 20,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: theme.border,
          marginTop: 20
        }}>
          <Text style={{ 
            fontSize: 14, 
            color: theme.textSecondary,
            textAlign: 'center',
            lineHeight: 20
          }}>
            📋 By using PixelChat, you agree to these terms and our commitment to providing a safe, reliable photo editing experience.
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