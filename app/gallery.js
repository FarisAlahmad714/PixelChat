import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';

export default function Gallery() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#007AFF', marginBottom: 20 }}>
        Photo Gallery
      </Text>
      <Text style={{ fontSize: 16, color: '#666', marginBottom: 40, textAlign: 'center' }}>
        Your edited photos will appear here
      </Text>
      
      <View style={{ 
        backgroundColor: '#f0f0f0', 
        padding: 40, 
        borderRadius: 8, 
        marginBottom: 30,
        width: 250,
        alignItems: 'center'
      }}>
        <Text style={{ color: '#999', fontSize: 14 }}>
          No photos yet
        </Text>
        <Text style={{ color: '#999', fontSize: 14, marginTop: 5 }}>
          Start editing to see your creations here!
        </Text>
      </View>

      <TouchableOpacity 
        style={{ 
          backgroundColor: '#007AFF', 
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
          padding: 16, 
          borderRadius: 8, 
          width: 200 
        }}
        onPress={() => router.back()}
      >
        <Text style={{ color: '#666', fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
          Back to Home
        </Text>
      </TouchableOpacity>
    </View>
  );
}