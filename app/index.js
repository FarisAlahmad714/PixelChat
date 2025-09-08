import React from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function Home() {
  const { theme } = useTheme();
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.primary }}>
      <StatusBar barStyle={theme.statusBarStyle} />
      <Text style={{ fontSize: 32, fontWeight: 'bold', color: theme.accent, marginBottom: 20 }}>
        PixelChat
      </Text>
      <Text style={{ fontSize: 16, color: theme.textSecondary, marginBottom: 40 }}>
        AI Photo Editor
      </Text>
      
      <TouchableOpacity 
        style={{ 
          backgroundColor: theme.accent, 
          padding: 16, 
          borderRadius: 8, 
          width: 200, 
          marginBottom: 10 
        }}
        onPress={() => router.push('/editor')}
      >
        <Text style={{ color: 'white', fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
          Start Editing
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={{ 
          borderColor: theme.accent, 
          borderWidth: 1, 
          padding: 16, 
          borderRadius: 8, 
          width: 200,
          marginBottom: 10
        }}
        onPress={() => router.push('/history')}
      >
        <Text style={{ color: theme.accent, fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
          💬 Chat History
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={{ 
          borderColor: theme.success, 
          borderWidth: 1, 
          padding: 16, 
          borderRadius: 8, 
          width: 200,
          marginBottom: 10
        }}
        onPress={() => router.push('/prompt-guide')}
      >
        <Text style={{ color: theme.success, fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
          📚 Prompt Guide
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={{ 
          padding: 16, 
          borderRadius: 8, 
          width: 200 
        }}
        onPress={() => router.push('/settings')}
      >
        <Text style={{ color: theme.textSecondary, fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
          Settings
        </Text>
      </TouchableOpacity>
    </View>
  );
}