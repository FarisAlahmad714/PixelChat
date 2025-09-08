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

export default function PrivacyPolicy() {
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
    Linking.openURL('mailto:support@pixelchat.app?subject=Privacy Policy Inquiry');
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
          Privacy Policy
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          textAlign: 'center', 
          marginTop: 8,
          fontWeight: '400'
        }}>
          How we protect your data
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

        <Section title="1. Information We Collect">
          <Paragraph>
            PixelChat collects the following information to provide our AI photo editing services:
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Photos:</Text> Images you upload or capture for editing purposes
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Chat Messages:</Text> Your editing instructions and conversations with our AI
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Usage Data:</Text> App usage statistics, feature usage, and edit counts for billing
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Device Information:</Text> Device type, operating system, app version for technical support
          </Paragraph>
        </Section>

        <Section title="2. How We Use Your Information">
          <Paragraph>
            We use your information solely to provide and improve our services:
          </Paragraph>
          <Paragraph>
            • Process your photos using Google Gemini AI to create edited images
          </Paragraph>
          <Paragraph>
            • Save your chat history locally on your device (if enabled)
          </Paragraph>
          <Paragraph>
            • Track usage for billing and subscription management
          </Paragraph>
          <Paragraph>
            • Improve our AI editing capabilities and user experience
          </Paragraph>
          <Paragraph>
            • Provide customer support when requested
          </Paragraph>
        </Section>

        <Section title="3. Information Sharing">
          <Paragraph>
            <Text style={{ fontWeight: '600' }}>Google Gemini AI:</Text> Your photos and editing instructions are sent to Google's Gemini AI service to process your editing requests. Google processes this data according to their privacy policy.
          </Paragraph>
          <Paragraph>
            <Text style={{ fontWeight: '600' }}>We do not:</Text>
          </Paragraph>
          <Paragraph>
            • Sell your photos or personal information to third parties
          </Paragraph>
          <Paragraph>
            • Store your photos on our servers after processing
          </Paragraph>
          <Paragraph>
            • Share your data for advertising or marketing purposes
          </Paragraph>
          <Paragraph>
            • Access your device's photo library beyond what you explicitly share
          </Paragraph>
        </Section>

        <Section title="4. Data Storage and Security">
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Local Storage:</Text> Chat history and settings are stored locally on your device
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Temporary Processing:</Text> Photos are temporarily processed by Google's AI service and not permanently stored
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Security:</Text> We use industry-standard encryption for data transmission
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Data Retention:</Text> Local chat data is kept until you clear it or uninstall the app
          </Paragraph>
        </Section>

        <Section title="5. Your California Privacy Rights (CCPA)">
          <Paragraph>
            If you are a California resident, you have the right to:
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Know:</Text> What personal information we collect and how it's used
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Delete:</Text> Request deletion of your personal information
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Opt-out:</Text> Opt out of sale of personal information (we don't sell your data)
          </Paragraph>
          <Paragraph>
            • <Text style={{ fontWeight: '600' }}>Non-discrimination:</Text> Equal service regardless of privacy choices
          </Paragraph>
          <Paragraph>
            To exercise these rights, contact us at support@pixelchat.app
          </Paragraph>
        </Section>

        <Section title="6. Children's Privacy">
          <Paragraph>
            PixelChat is not intended for children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us.
          </Paragraph>
        </Section>

        <Section title="7. Changes to This Policy">
          <Paragraph>
            We may update this privacy policy to reflect changes in our practices or for legal compliance. We will notify users of significant changes through the app or via email.
          </Paragraph>
        </Section>

        <Section title="8. Contact Us">
          <Paragraph>
            If you have questions about this privacy policy or your data:
          </Paragraph>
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
            Email: support@pixelchat.app
          </Paragraph>
          <Paragraph>
            For California residents exercising CCPA rights, please include "CCPA Request" in your subject line.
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
            🔒 Your privacy is important to us. We're committed to protecting your data and being transparent about our practices.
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