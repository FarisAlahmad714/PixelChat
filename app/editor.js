import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

export default function Editor() {
  const [selectedImage, setSelectedImage] = useState(null);

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert("Permission required", "Camera permission is needed to take photos");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: 'white', padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#007AFF', marginBottom: 20, textAlign: 'center' }}>
        Photo Editor
      </Text>
      
      {selectedImage ? (
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Image 
            source={{ uri: selectedImage }} 
            style={{ 
              width: 300, 
              height: 300, 
              borderRadius: 8, 
              marginBottom: 20,
              resizeMode: 'cover'
            }} 
          />
          
          <Text style={{ fontSize: 16, color: '#666', marginBottom: 30, textAlign: 'center' }}>
            Now chat with AI to edit your photo!
          </Text>
          
          <TouchableOpacity 
            style={{ 
              backgroundColor: '#28a745', 
              padding: 16, 
              borderRadius: 8, 
              width: 250, 
              marginBottom: 10 
            }}
            onPress={() => router.push(`/chat?imageUri=${encodeURIComponent(selectedImage)}`)}
          >
            <Text style={{ color: 'white', fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
              Start AI Chat Editing
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={{ 
              borderColor: '#007AFF', 
              borderWidth: 1, 
              padding: 16, 
              borderRadius: 8, 
              width: 250, 
              marginBottom: 10 
            }}
            onPress={() => setSelectedImage(null)}
          >
            <Text style={{ color: '#007AFF', fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
              Choose Different Photo
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#666', marginBottom: 40, textAlign: 'center' }}>
            Select or take a photo to start editing
          </Text>
          
          <TouchableOpacity 
            style={{ 
              backgroundColor: '#007AFF', 
              padding: 16, 
              borderRadius: 8, 
              width: 200, 
              marginBottom: 10 
            }}
            onPress={takePhoto}
          >
            <Text style={{ color: 'white', fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
              Take Photo
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={{ 
              borderColor: '#007AFF', 
              borderWidth: 1, 
              padding: 16, 
              borderRadius: 8, 
              width: 200,
              marginBottom: 20
            }}
            onPress={pickImage}
          >
            <Text style={{ color: '#007AFF', fontSize: 16, textAlign: 'center', fontWeight: '600' }}>
              Choose from Gallery
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      <TouchableOpacity 
        style={{ 
          padding: 16, 
          borderRadius: 8, 
          width: 200,
          alignSelf: 'center'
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