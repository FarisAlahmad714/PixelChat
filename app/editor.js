import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, Alert, StatusBar, Dimensions } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function Editor() {
  const { theme } = useTheme();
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
    <View style={{ flex: 1, backgroundColor: theme.primary }}>
      <StatusBar barStyle={theme.statusBarStyle} />
      
      {/* Header Section */}
      <View style={{ paddingTop: 80, paddingHorizontal: 30, paddingBottom: 30 }}>
        <Text style={{ 
          fontSize: 36, 
          fontWeight: '800', 
          color: theme.text,
          letterSpacing: -1
        }}>
          Photo Studio
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          marginTop: 8,
          fontWeight: '400'
        }}>
          Select or capture your masterpiece
        </Text>
      </View>

      {selectedImage ? (
        <View style={{ flex: 1, paddingHorizontal: 30 }}>
          {/* Photo Preview Card */}
          <View style={{
            backgroundColor: theme.secondary,
            borderRadius: 24,
            padding: 24,
            marginBottom: 30,
            borderWidth: 1,
            borderColor: theme.border,
            alignItems: 'center'
          }}>
            <Image 
              source={{ uri: selectedImage }} 
              style={{ 
                width: width - 108, 
                height: width - 108, 
                borderRadius: 16, 
                marginBottom: 20,
                resizeMode: 'cover'
              }} 
            />
            
            <Text style={{ 
              fontSize: 18, 
              color: theme.text, 
              fontWeight: '600',
              marginBottom: 8,
              textAlign: 'center' 
            }}>
              Perfect! Ready to edit
            </Text>
            <Text style={{ 
              fontSize: 15, 
              color: theme.textSecondary, 
              textAlign: 'center',
              lineHeight: 22
            }}>
              Chat with AI to transform your photo
            </Text>
          </View>
          
          {/* Action Buttons */}
          <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 50 }}>
            <TouchableOpacity 
              style={{ 
                backgroundColor: theme.accent,
                borderRadius: 20,
                padding: 20,
                marginBottom: 16,
                shadowColor: theme.accent,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
                elevation: 12
              }}
              onPress={() => router.push(`/chat?imageUri=${encodeURIComponent(selectedImage)}`)}
              activeOpacity={0.8}
            >
              <Text style={{ 
                color: 'white', 
                fontSize: 18, 
                textAlign: 'center', 
                fontWeight: '700' 
              }}>
                ✨ Start AI Editing
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={{ 
                backgroundColor: theme.secondary,
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: 20,
                padding: 20,
                marginBottom: 16
              }}
              onPress={() => setSelectedImage(null)}
              activeOpacity={0.7}
            >
              <Text style={{ 
                color: theme.text, 
                fontSize: 16, 
                textAlign: 'center', 
                fontWeight: '600' 
              }}>
                Choose Different Photo
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={{ flex: 1, paddingHorizontal: 30 }}>
          {/* Empty State */}
          <View style={{ 
            flex: 1, 
            justifyContent: 'center', 
            alignItems: 'center',
            marginBottom: 100 
          }}>
            <Text style={{ fontSize: 72, marginBottom: 24 }}>📸</Text>
            <Text style={{ 
              fontSize: 20, 
              fontWeight: '600',
              color: theme.text, 
              marginBottom: 12, 
              textAlign: 'center' 
            }}>
              No photo selected
            </Text>
            <Text style={{ 
              fontSize: 16, 
              color: theme.textSecondary, 
              textAlign: 'center',
              lineHeight: 24,
              marginBottom: 50
            }}>
              Capture a new moment or choose from{'\n'}your gallery to begin editing
            </Text>
            
            {/* Photo Options Cards */}
            <View style={{ width: '100%' }}>
              <TouchableOpacity 
                style={{ 
                  backgroundColor: theme.accent,
                  borderRadius: 20,
                  padding: 24,
                  marginBottom: 16,
                  alignItems: 'center',
                  shadowColor: theme.accent,
                  shadowOffset: { width: 0, height: 6 },
                  shadowOpacity: 0.25,
                  shadowRadius: 12,
                  elevation: 8
                }}
                onPress={takePhoto}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 24, marginBottom: 8 }}>📷</Text>
                <Text style={{ 
                  color: 'white', 
                  fontSize: 18, 
                  fontWeight: '700',
                  marginBottom: 4
                }}>
                  Take Photo
                </Text>
                <Text style={{ 
                  color: 'rgba(255,255,255,0.8)', 
                  fontSize: 14,
                  textAlign: 'center'
                }}>
                  Capture with camera
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={{ 
                  backgroundColor: theme.secondary,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: 20,
                  padding: 24,
                  alignItems: 'center'
                }}
                onPress={pickImage}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 24, marginBottom: 8 }}>🖼️</Text>
                <Text style={{ 
                  color: theme.text, 
                  fontSize: 18, 
                  fontWeight: '700',
                  marginBottom: 4
                }}>
                  Choose from Gallery
                </Text>
                <Text style={{ 
                  color: theme.textSecondary, 
                  fontSize: 14,
                  textAlign: 'center'
                }}>
                  Select existing photo
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
      
      {/* Back Button */}
      <View style={{ paddingHorizontal: 30, paddingBottom: 50 }}>
        <TouchableOpacity 
          style={{ 
            padding: 18,
            borderRadius: 16,
            backgroundColor: theme.secondary,
            borderWidth: 1,
            borderColor: theme.border,
            alignItems: 'center'
          }}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={{ 
            color: theme.text, 
            fontSize: 16, 
            fontWeight: '600' 
          }}>
            ← Back to Home
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}