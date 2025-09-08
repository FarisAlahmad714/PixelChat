import React from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function Home() {
  const { theme } = useTheme();
  
  return (
    <View style={{ flex: 1, backgroundColor: theme.primary }}>
      <StatusBar barStyle={theme.statusBarStyle} />
      
      {/* Header Section */}
      <View style={{ paddingTop: 80, paddingHorizontal: 30, paddingBottom: 50 }}>
        <Text style={{ 
          fontSize: 42, 
          fontWeight: '800', 
          color: theme.text,
          letterSpacing: -1
        }}>
          PixelChat
        </Text>
        <Text style={{ 
          fontSize: 18, 
          color: theme.textSecondary, 
          marginTop: 8,
          fontWeight: '400'
        }}>
          Transform photos with AI conversation
        </Text>
      </View>

      {/* Main Action Card */}
      <View style={{ paddingHorizontal: 30, marginBottom: 40 }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.accent,
            borderRadius: 24,
            padding: 32,
            alignItems: 'center',
            shadowColor: theme.accent,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 12,
            overflow: 'hidden'
          }}
          onPress={() => router.push('/editor')}
          activeOpacity={0.8}
        >
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop' }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.2
            }}
          />
          <Text style={{ 
            color: 'white', 
            fontSize: 20, 
            fontWeight: '700',
            marginBottom: 8,
            zIndex: 1
          }}>
            Start Creating
          </Text>
          <Text style={{ 
            color: 'rgba(255,255,255,0.9)', 
            fontSize: 15,
            textAlign: 'center',
            lineHeight: 22,
            zIndex: 1
          }}>
            Upload a photo and tell AI how to edit it
          </Text>
        </TouchableOpacity>
      </View>

      {/* Create from Text Card */}
      <View style={{ paddingHorizontal: 30, marginBottom: 40 }}>
        <TouchableOpacity
          style={{
            backgroundColor: '#6366f1',
            borderRadius: 24,
            padding: 32,
            alignItems: 'center',
            shadowColor: '#6366f1',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.3,
            shadowRadius: 16,
            elevation: 12,
            overflow: 'hidden'
          }}
          onPress={() => router.push('/create')}
          activeOpacity={0.8}
        >
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=600&fit=crop' }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.2
            }}
          />
          <Text style={{ 
            color: 'white', 
            fontSize: 20, 
            fontWeight: '700',
            marginBottom: 8,
            zIndex: 1
          }}>
            Create from Text
          </Text>
          <Text style={{ 
            color: 'rgba(255,255,255,0.9)', 
            fontSize: 15,
            textAlign: 'center',
            lineHeight: 22,
            zIndex: 1
          }}>
            Describe what you want and AI will create it
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions Grid */}
      <View style={{ 
        paddingHorizontal: 30, 
        flexDirection: 'row', 
        justifyContent: 'space-between',
        marginBottom: 50 
      }}>
        
        {/* History Card */}
        <TouchableOpacity
          style={{
            backgroundColor: theme.secondary,
            borderRadius: 20,
            padding: 24,
            flex: 1,
            marginRight: 12,
            borderWidth: 1,
            borderColor: theme.border,
            overflow: 'hidden'
          }}
          onPress={() => router.push('/history')}
          activeOpacity={0.7}
        >
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&h=300&fit=crop' }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.1
            }}
          />
          <Text style={{ 
            color: theme.text, 
            fontSize: 16, 
            fontWeight: '600',
            marginBottom: 4,
            zIndex: 1
          }}>
            History
          </Text>
          <Text style={{ 
            color: theme.textSecondary, 
            fontSize: 13,
            lineHeight: 18,
            zIndex: 1
          }}>
            View past conversations
          </Text>
        </TouchableOpacity>

        {/* Guide Card */}
        <TouchableOpacity
          style={{
            backgroundColor: theme.secondary,
            borderRadius: 20,
            padding: 24,
            flex: 1,
            marginLeft: 12,
            borderWidth: 1,
            borderColor: theme.border,
            overflow: 'hidden'
          }}
          onPress={() => router.push('/prompt-guide')}
          activeOpacity={0.7}
        >
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop' }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.1
            }}
          />
          <Text style={{ 
            color: theme.text, 
            fontSize: 16, 
            fontWeight: '600',
            marginBottom: 4,
            zIndex: 1
          }}>
            Guide
          </Text>
          <Text style={{ 
            color: theme.textSecondary, 
            fontSize: 13,
            lineHeight: 18,
            zIndex: 1
          }}>
            Learn better prompts
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Actions */}
      <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 30 }}>
        <TouchableOpacity
          style={{
            marginHorizontal: 30,
            padding: 18,
            borderRadius: 16,
            backgroundColor: theme.secondary,
            borderWidth: 1,
            borderColor: theme.border,
            alignItems: 'center',
            marginBottom: 20
          }}
          onPress={() => router.push('/settings')}
          activeOpacity={0.7}
        >
          <Text style={{ 
            color: theme.text, 
            fontSize: 16, 
            fontWeight: '600' 
          }}>
            Settings & Account
          </Text>
        </TouchableOpacity>

        {/* Legal Links */}
        <View style={{ 
          flexDirection: 'row', 
          justifyContent: 'center', 
          paddingHorizontal: 30,
          paddingVertical: 16
        }}>
          <TouchableOpacity
            onPress={() => router.push('/privacy-policy')}
            activeOpacity={0.7}
            style={{ marginRight: 20 }}
          >
            <Text style={{ 
              color: theme.textTertiary, 
              fontSize: 14, 
              fontWeight: '500',
              textDecorationLine: 'underline'
            }}>
              Privacy Policy
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => router.push('/terms-of-service')}
            activeOpacity={0.7}
          >
            <Text style={{ 
              color: theme.textTertiary, 
              fontSize: 14, 
              fontWeight: '500',
              textDecorationLine: 'underline'
            }}>
              Terms of Service
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}