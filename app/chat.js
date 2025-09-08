import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  KeyboardAvoidingView, 
  Platform,
  Alert,
  Keyboard,
  Modal,
  Dimensions
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { UsageTracker } from '../utils/usageTracker';

export default function Chat() {
  const { imageUri, sessionId } = useLocalSearchParams();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I can see your photo. Tell me how you'd like to edit it! For example: 'make the sky more blue' or 'remove the background' or 'make it brighter'",
      isAI: true,
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const textInputRef = useRef(null);
  const scrollViewRef = useRef(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentSessionId, setCurrentSessionId] = useState(sessionId || `session_${Date.now()}`);
  const [currentWorkingImage, setCurrentWorkingImage] = useState(imageUri); // Track the latest edited image
  const [appSettings, setAppSettings] = useState({
    showPresets: true,
    enableHistory: true,
    imageQuality: 'high'
  });

  // Initialize Google AI
  const genAI = new GoogleGenerativeAI('AIzaSyC5yRDnr6wXC3P47xIP-Rm5XRD5NuQD78g');

  // Chat session management
  const saveChatSession = async (messages, sessionId, originalImageUri) => {
    try {
      const session = {
        id: sessionId,
        messages,
        originalImageUri,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      await AsyncStorage.setItem(`chat_${sessionId}`, JSON.stringify(session));
      
      // Also update the sessions list
      const sessionsData = await AsyncStorage.getItem('chat_sessions');
      const sessions = sessionsData ? JSON.parse(sessionsData) : [];
      
      const existingIndex = sessions.findIndex(s => s.id === sessionId);
      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
      } else {
        sessions.unshift(session); // Add to beginning
      }
      
      await AsyncStorage.setItem('chat_sessions', JSON.stringify(sessions));
      console.log('Chat session saved:', sessionId);
    } catch (error) {
      console.error('Error saving chat session:', error);
    }
  };

  const loadChatSession = async (sessionId) => {
    try {
      const sessionData = await AsyncStorage.getItem(`chat_${sessionId}`);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        setMessages(session.messages);
        
        // Find the most recent edited image for iterative editing
        const messagesWithImages = session.messages.filter(msg => msg.editedImage);
        if (messagesWithImages.length > 0) {
          const latestEditedImage = messagesWithImages[messagesWithImages.length - 1].editedImage;
          setCurrentWorkingImage(latestEditedImage);
          console.log('Updated working image from chat history');
        }
        
        console.log('Chat session loaded:', sessionId);
        return session;
      }
    } catch (error) {
      console.error('Error loading chat session:', error);
    }
    return null;
  };

  // Load app settings
  const loadAppSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('app_settings');
      if (savedSettings) {
        setAppSettings(prev => ({ ...prev, ...JSON.parse(savedSettings) }));
      }
    } catch (error) {
      console.error('Error loading app settings:', error);
    }
  };

  // Load existing session on mount
  useEffect(() => {
    loadAppSettings();
    if (sessionId) {
      loadChatSession(sessionId);
    }
  }, [sessionId]);

  const openImageModal = (imageUri) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const closeImageModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  const saveImageToGallery = async (imageUri) => {
    try {
      console.log('Starting save process with URI:', imageUri.substring(0, 50) + '...');
      
      // Create filename with timestamp - try cache directory instead
      const timestamp = Date.now();
      const filename = `PixelChat_Edit_${timestamp}.jpg`;
      const fileUri = `${FileSystem.cacheDirectory}${filename}`;
      console.log('Target file URI:', fileUri);
      
      if (imageUri.startsWith('data:image')) {
        // Handle base64 image from AI
        console.log('Processing base64 image...');
        const base64Data = imageUri.split(',')[1];
        console.log('Base64 data length:', base64Data.length);
        
        await FileSystem.writeAsStringAsync(fileUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        console.log('Base64 file created successfully');
        
        // Check if file was actually created
        const fileInfo = await FileSystem.getInfoAsync(fileUri);
        console.log('File info:', fileInfo);
        
        if (!fileInfo.exists) {
          throw new Error('File was not created successfully');
        }
      } else {
        // Handle regular file URI  
        console.log('Copying regular file...');
        await FileSystem.copyAsync({ 
          from: imageUri, 
          to: fileUri 
        });
        console.log('File copied');
      }

      // Expo Go limitation workaround - copy to a simple filename and share
      console.log('Using Expo Go compatible save method...');
      
      // Copy to a simple filename without timestamp
      const simpleUri = `${FileSystem.cacheDirectory}pixelchat_edit.jpg`;
      await FileSystem.copyAsync({
        from: fileUri,
        to: simpleUri
      });
      console.log('Copied to simple URI:', simpleUri);
      
      // Show alert with instructions
      Alert.alert(
        '✅ Photo Edited!',
        'Your photo has been edited successfully!\n\nTo save to Photos:\n1. Press OK to open Files app\n2. Navigate to the PixelChat folder\n3. Long press the image\n4. Select "Save to Photos"',
        [
          {
            text: 'Open Files',
            onPress: async () => {
              try {
                await Sharing.shareAsync(simpleUri);
              } catch (e) {
                console.log('Could not open sharing');
              }
            }
          },
          { text: 'OK' }
        ]
      );
      
    } catch (error) {
      console.error('Save error details:', error);
      Alert.alert('❌ Error', `Failed to save: ${error.message}`);
    }
  };

  const sendMessage = async (presetUsed = null) => {
    if (inputText.trim() && !isLoading) {
      // Check usage limits before processing
      const canEdit = await UsageTracker.canEdit();
      if (!canEdit) {
        Alert.alert(
          'Usage Limit Reached', 
          'You\'ve reached your edit limit. Upgrade to Premium for more edits!',
          [
            { text: 'Cancel' },
            { text: 'Upgrade', onPress: () => router.push('/settings') }
          ]
        );
        return;
      }
      const userMessage = {
        id: messages.length + 1,
        text: inputText,
        isAI: false,
        timestamp: new Date().toLocaleTimeString()
      };
      
      const currentInput = inputText;
      setMessages(prev => [...prev, userMessage]);
      setInputText('');
      setIsLoading(true);
      
      // Dismiss keyboard and scroll to bottom
      Keyboard.dismiss();
      textInputRef.current?.blur();
      
      // Auto-scroll to show user message
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);

      // Add loading message immediately
      const loadingMessage = {
        id: messages.length + 2,
        text: "🎨 AI is editing your photo...",
        isAI: true,
        isLoading: true,
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, loadingMessage]);

      // Auto-scroll to show loading message
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 200);
      
      try {
        // Get AI response from Gemini 2.5 Flash Image (Nano Banana) - the photo editing model
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image-preview" });
        
        // Convert image to base64 (use current working image for iterative editing)
        const imageResponse = await fetch(currentWorkingImage);
        const blob = await imageResponse.blob();
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(blob);
        });

        const imagePart = {
          inlineData: {
            data: base64,
            mimeType: "image/jpeg"
          }
        };

        const prompt = `Edit this photo based on the user's request: "${currentInput}"

Generate a new edited version of this image that fulfills the user's editing request. Apply the changes directly to create the edited photo they want.`;

        const result = await model.generateContent([prompt, imagePart]);
        const aiResponse = await result.response;
        
        // Check if AI returned an edited image
        const candidates = aiResponse.candidates;
        let aiMessage;
        
        if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts) {
          const parts = candidates[0].content.parts;
          
          // Look for image in response
          const imagePart = parts.find(part => part.inlineData);
          const textPart = parts.find(part => part.text);
          
          if (imagePart) {
            // AI returned an edited image!
            const editedImageData = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            
            // Update current working image for iterative editing
            setCurrentWorkingImage(editedImageData);
            
            // Record successful edit
            await UsageTracker.recordEdit(presetUsed);
            
            aiMessage = {
              id: messages.length + 2,
              text: textPart?.text || "Here's your edited photo!",
              editedImage: editedImageData,
              isAI: true,
              timestamp: new Date().toLocaleTimeString()
            };
          } else {
            // Text-only response
            aiMessage = {
              id: messages.length + 2,
              text: textPart?.text || "I couldn't edit the photo, but here's some advice...",
              isAI: true,
              timestamp: new Date().toLocaleTimeString()
            };
          }
        } else {
          // Fallback
          aiMessage = {
            id: messages.length + 2,
            text: "Sorry, I couldn't process your photo editing request.",
            isAI: true,
            timestamp: new Date().toLocaleTimeString()
          };
        }
        
        // Replace loading message with actual AI response
        setMessages(prev => {
          const newMessages = [...prev];
          const loadingIndex = newMessages.findIndex(msg => msg.isLoading);
          if (loadingIndex !== -1) {
            newMessages[loadingIndex] = aiMessage;
          } else {
            newMessages.push(aiMessage);
          }
          
          // Auto-save chat session if enabled
          if (appSettings.enableHistory) {
            saveChatSession(newMessages, currentSessionId, imageUri);
          }
          
          return newMessages;
        });
        
        // Auto-scroll to bottom after AI response
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } catch (error) {
        console.error('AI Error:', error);
        const errorResponse = {
          id: messages.length + 2,
          text: "Sorry, I'm having trouble processing your request right now. Please try again!",
          isAI: true,
          timestamp: new Date().toLocaleTimeString()
        };
        // Replace loading message with error response
        setMessages(prev => {
          const newMessages = [...prev];
          const loadingIndex = newMessages.findIndex(msg => msg.isLoading);
          if (loadingIndex !== -1) {
            newMessages[loadingIndex] = errorResponse;
          } else {
            newMessages.push(errorResponse);
          }
          
          // Auto-save chat session even on error if enabled
          if (appSettings.enableHistory) {
            saveChatSession(newMessages, currentSessionId, imageUri);
          }
          
          return newMessages;
        });
        
        // Auto-scroll to bottom even on error
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: 'white' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      {/* Header with photo */}
      <View style={{ 
        padding: 15, 
        borderBottomWidth: 1, 
        borderBottomColor: '#e0e0e0',
        alignItems: 'center'
      }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#007AFF', marginBottom: 10 }}>
          AI Photo Editor
        </Text>
        {imageUri && (
          <View style={{ alignItems: 'center' }}>
            <Image 
              source={{ uri: imageUri }} 
              style={{ 
                width: 120, 
                height: 120, 
                borderRadius: 8,
                resizeMode: 'cover'
              }} 
            />
            <Text style={{ 
              fontSize: 12, 
              color: '#666', 
              marginTop: 4,
              fontWeight: '500'
            }}>
              Original Photo
            </Text>
          </View>
        )}
      </View>
      
      {/* Chat Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={{ flex: 1, padding: 15 }}
        contentContainerStyle={{ paddingBottom: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={{
              alignSelf: message.isAI ? 'flex-start' : 'flex-end',
              backgroundColor: message.isAI ? '#f0f0f0' : '#007AFF',
              padding: 12,
              borderRadius: 12,
              marginVertical: 5,
              maxWidth: '80%',
            }}
          >
            {message.editedImage && (
              <TouchableOpacity onPress={() => openImageModal(message.editedImage)}>
                <Image 
                  source={{ uri: message.editedImage }}
                  style={{
                    width: 200,
                    height: 200,
                    borderRadius: 8,
                    marginBottom: 10,
                    resizeMode: 'cover'
                  }}
                />
              </TouchableOpacity>
            )}
            {message.isLoading && (
              <View style={{ 
                backgroundColor: '#e0e0e0', 
                width: 200, 
                height: 200, 
                borderRadius: 8, 
                marginBottom: 10,
                justifyContent: 'center',
                alignItems: 'center'
              }}>
                <Text style={{ fontSize: 30 }}>🎨</Text>
                <Text style={{ fontSize: 14, color: '#666', marginTop: 5 }}>
                  Editing...
                </Text>
              </View>
            )}
            <Text style={{ 
              color: message.isAI ? '#333' : 'white',
              fontSize: 16,
              fontStyle: message.isLoading ? 'italic' : 'normal'
            }}>
              {message.text}
            </Text>
            <Text style={{ 
              color: message.isAI ? '#666' : '#ccc',
              fontSize: 12,
              marginTop: 5 
            }}>
              {message.timestamp}
            </Text>
          </View>
        ))}
      </ScrollView>
      
      {/* Quick Edit Presets - Only show if enabled in settings */}
      {appSettings.showPresets && (
        <View style={{ 
          paddingHorizontal: 15, 
          paddingTop: 10,
          borderTopWidth: 1, 
          borderTopColor: '#e0e0e0',
          backgroundColor: '#f8f9fa'
        }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={{ paddingBottom: 10 }}
        >
          {[
            { emoji: '☀️', text: 'Brighten', prompt: 'Make this photo brighter and more vibrant' },
            { emoji: '✂️', text: 'Remove BG', prompt: 'Remove the background from this photo' },
            { emoji: '📷', text: 'Vintage', prompt: 'Make this photo look vintage and retro' },
            { emoji: '🌈', text: 'Colorful', prompt: 'Make this photo more colorful and saturated' },
            { emoji: '🌫️', text: 'Blur BG', prompt: 'Blur the background while keeping the subject sharp' },
            { emoji: '🎨', text: 'Artistic', prompt: 'Make this photo look like a beautiful painting' },
            { emoji: '⚫', text: 'B&W', prompt: 'Convert this photo to black and white with dramatic contrast' },
            { emoji: '✨', text: 'Enhance', prompt: 'Enhance this photo to make it look professional' }
          ].map((preset, index) => (
            <TouchableOpacity
              key={index}
              style={{
                backgroundColor: 'white',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
                marginRight: 8,
                borderWidth: 1,
                borderColor: '#e0e0e0',
                alignItems: 'center',
                minWidth: 70
              }}
              onPress={() => {
                if (!isLoading) {
                  setInputText(preset.prompt);
                  setTimeout(() => sendMessage(preset.text), 100);
                }
              }}
              disabled={isLoading}
            >
              <Text style={{ fontSize: 16, marginBottom: 2 }}>{preset.emoji}</Text>
              <Text style={{ 
                fontSize: 11, 
                color: isLoading ? '#ccc' : '#666',
                fontWeight: '500'
              }}>
                {preset.text}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        </View>
      )}
      
      {/* Input Area */}
      <View style={{ 
        flexDirection: 'row', 
        padding: 15, 
        paddingTop: 10,
        backgroundColor: '#f8f9fa',
        alignItems: 'center'
      }}>
        <TextInput
          ref={textInputRef}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 20,
            paddingHorizontal: 15,
            paddingVertical: 10,
            fontSize: 16,
            marginRight: 10,
            maxHeight: 100
          }}
          placeholder="Tell me how to edit your photo..."
          value={inputText}
          onChangeText={setInputText}
          multiline
          returnKeyType="send"
          onSubmitEditing={sendMessage}
          blurOnSubmit={true}
        />
        <TouchableOpacity
          style={{
            backgroundColor: isLoading ? '#ccc' : '#007AFF',
            borderRadius: 20,
            paddingHorizontal: 20,
            paddingVertical: 10
          }}
          onPress={sendMessage}
          disabled={isLoading}
        >
          <Text style={{ color: 'white', fontWeight: '600' }}>
            {isLoading ? 'AI...' : 'Send'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Back Button */}
      <TouchableOpacity 
        style={{ 
          position: 'absolute',
          top: 50,
          left: 15,
          padding: 8,
          backgroundColor: 'rgba(0,0,0,0.3)',
          borderRadius: 20
        }}
        onPress={() => router.back()}
      >
        <Text style={{ color: 'white', fontSize: 16 }}>
          ← Back
        </Text>
      </TouchableOpacity>

      {/* Image Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeImageModal}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.9)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {selectedImage && (
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center'
              }}
              maximumZoomScale={5}
              minimumZoomScale={1}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              centerContent={true}
              pinchGestureEnabled={true}
            >
              <Image
                source={{ uri: selectedImage }}
                style={{
                  width: Dimensions.get('window').width - 40,
                  height: Dimensions.get('window').height - 200,
                  resizeMode: 'contain'
                }}
              />
            </ScrollView>
          )}
          
          {/* Modal Controls */}
          <View style={{
            position: 'absolute',
            bottom: 50,
            flexDirection: 'row',
            justifyContent: 'space-around',
            width: '100%',
            paddingHorizontal: 20
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#007AFF',
                padding: 15,
                borderRadius: 25,
                minWidth: 120,
                alignItems: 'center'
              }}
              onPress={() => {
                saveImageToGallery(selectedImage);
                closeImageModal();
              }}
            >
              <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>
                💾 Save
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                padding: 15,
                borderRadius: 25,
                minWidth: 120,
                alignItems: 'center'
              }}
              onPress={closeImageModal}
            >
              <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>
                ✕ Close
              </Text>
            </TouchableOpacity>
          </View>

          {/* Close button in top corner */}
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: 50,
              right: 20,
              backgroundColor: 'rgba(0,0,0,0.5)',
              borderRadius: 20,
              padding: 10
            }}
            onPress={closeImageModal}
          >
            <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>
              ✕
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}