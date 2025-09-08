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
  Dimensions,
  StatusBar
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { UsageTracker } from '../utils/usageTracker';
import { useTheme } from '../context/ThemeContext';
import { ContentFilter } from '../utils/contentFilter';

export default function Chat() {
  const { imageUri, sessionId } = useLocalSearchParams();
  const { theme } = useTheme();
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

  // Load existing session on mount and check content
  useEffect(() => {
    loadAppSettings();
    if (sessionId) {
      loadChatSession(sessionId);
    } else if (imageUri) {
      // For new sessions, check content before allowing chat
      checkInitialContent();
    }
  }, [sessionId]);

  const checkInitialContent = async () => {
    try {
      const contentCheck = await ContentFilter.detectInappropriateContent(imageUri);
      if (!contentCheck.isAppropriate) {
        // Block the chat and show error
        setMessages([{
          id: 1,
          text: ContentFilter.getBlockedContentMessage(contentCheck.reason),
          isAI: true,
          timestamp: new Date().toLocaleTimeString(),
          isError: true,
          showRetry: false
        }]);
        return;
      }
    } catch (error) {
      console.error('Content filtering error during init:', error);
      // On error, allow chat but log for review
    }
  };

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
        // Content filtering check before processing
        const contentCheck = await ContentFilter.detectInappropriateContent(currentWorkingImage);
        if (!contentCheck.isAppropriate) {
          const errorResponse = {
            id: messages.length + 2,
            text: ContentFilter.getBlockedContentMessage(contentCheck.reason),
            isAI: true,
            timestamp: new Date().toLocaleTimeString(),
            isError: true,
            showRetry: false
          };
          
          setMessages(prev => {
            const newMessages = [...prev];
            const loadingIndex = newMessages.findIndex(msg => msg.isLoading);
            if (loadingIndex !== -1) {
              newMessages[loadingIndex] = errorResponse;
            } else {
              newMessages.push(errorResponse);
            }
            return newMessages;
          });
          
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 100);
          return;
        }

        // Get AI response from Gemini 2.5 Flash Image (Nano Banana) - the photo editing model
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-image-preview" });
        
        // Convert image to base64 (use current working image for iterative editing)
        const imageResponse = await fetch(currentWorkingImage);
        if (!imageResponse.ok) {
          throw new Error(`Failed to load image: ${imageResponse.status} ${imageResponse.statusText}`);
        }
        
        const blob = await imageResponse.blob();
        if (!blob || blob.size === 0) {
          throw new Error('Image file is empty or corrupted');
        }
        
        // Check image size (limit to ~10MB to avoid issues)
        if (blob.size > 10 * 1024 * 1024) {
          throw new Error('Image is too large (max 10MB). Please use a smaller image.');
        }
        
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            try {
              const result = reader.result.split(',')[1];
              if (!result) {
                reject(new Error('Failed to convert image to base64'));
              } else {
                resolve(result);
              }
            } catch (err) {
              reject(new Error('Image conversion failed'));
            }
          };
          reader.onerror = () => reject(new Error('Failed to read image file'));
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
        
        // Determine specific error type and provide appropriate message
        let errorMessage = "Sorry, I'm having trouble processing your request right now.";
        let showRetryButton = true;
        
        if (!navigator.onLine || error.code === 'NETWORK_ERROR') {
          errorMessage = "🌐 No internet connection. Please check your network and try again.";
        } else if (error.message?.includes('429') || error.message?.includes('quota') || error.message?.includes('rate limit')) {
          errorMessage = "🚫 API limit reached. Please wait a moment and try again, or upgrade to Premium for more edits.";
        } else if (error.message?.includes('401') || error.message?.includes('unauthorized')) {
          errorMessage = "🔑 Authentication error. Please restart the app and try again.";
        } else if (error.message?.includes('400') || error.message?.includes('invalid')) {
          errorMessage = "⚠️ Invalid request. Try rephrasing your edit request or selecting a different photo.";
          showRetryButton = false;
        } else if (error.message?.includes('413') || error.message?.includes('too large')) {
          errorMessage = "📏 Image is too large. Try using a smaller photo or compress it first.";
          showRetryButton = false;
        } else if (error.message?.includes('SAFETY') || error.message?.includes('blocked') || error.message?.includes('content policy')) {
          errorMessage = "🔒 This image violates our content policy and cannot be edited.\n\nReason: Inappropriate content detected\n\nPlease select a family-friendly photo to continue editing.";
          showRetryButton = false;
        } else if (error.message?.includes('timeout')) {
          errorMessage = "⏱️ Request timed out. The AI service is busy, please try again in a moment.";
        } else if (error.name === 'TypeError' && error.message?.includes('fetch')) {
          errorMessage = "🌐 Network error occurred. Please check your connection and try again.";
        }
        
        const errorResponse = {
          id: messages.length + 2,
          text: errorMessage,
          isAI: true,
          timestamp: new Date().toLocaleTimeString(),
          isError: true,
          showRetry: showRetryButton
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
      style={{ flex: 1, backgroundColor: theme.primary }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <StatusBar barStyle={theme.statusBarStyle} />
      
      {/* Header */}
      <View style={{ 
        backgroundColor: theme.secondary,
        paddingTop: 60, 
        paddingBottom: 20,
        paddingHorizontal: 24,
        borderBottomWidth: 1, 
        borderBottomColor: theme.border,
        alignItems: 'center'
      }}>
        <Text style={{ 
          fontSize: 24, 
          fontWeight: '800', 
          color: theme.text, 
          marginBottom: 12,
          letterSpacing: -0.5
        }}>
          AI Studio
        </Text>
        {imageUri && (
          <View style={{ 
            backgroundColor: theme.primary,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: theme.border,
            alignItems: 'center'
          }}>
            <Image 
              source={{ uri: imageUri }} 
              style={{ 
                width: 100, 
                height: 100, 
                borderRadius: 12,
                resizeMode: 'cover'
              }} 
            />
            <Text style={{ 
              fontSize: 12, 
              color: theme.textSecondary, 
              marginTop: 8,
              fontWeight: '500'
            }}>
              Working Image
            </Text>
          </View>
        )}
      </View>
      
      {/* Chat Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}
        contentContainerStyle={{ paddingBottom: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={{
              alignSelf: message.isAI ? 'flex-start' : 'flex-end',
              backgroundColor: message.isAI ? theme.secondary : theme.accent,
              padding: 16,
              borderRadius: 18,
              marginVertical: 8,
              maxWidth: '85%',
              borderWidth: 1,
              borderColor: message.isAI ? theme.border : 'transparent',
              shadowColor: message.isAI ? 'transparent' : theme.accent,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: message.isAI ? 0 : 0.3,
              shadowRadius: 8,
              elevation: message.isAI ? 0 : 6
            }}
          >
            {message.editedImage && (
              <TouchableOpacity 
                onPress={() => openImageModal(message.editedImage)}
                style={{
                  borderRadius: 12,
                  overflow: 'hidden',
                  marginBottom: 12
                }}
              >
                <Image 
                  source={{ uri: message.editedImage }}
                  style={{
                    width: 220,
                    height: 220,
                    borderRadius: 12,
                    resizeMode: 'cover'
                  }}
                />
              </TouchableOpacity>
            )}
            {message.isLoading && (
              <View style={{ 
                backgroundColor: theme.tertiary, 
                width: 220, 
                height: 220, 
                borderRadius: 12, 
                marginBottom: 12,
                justifyContent: 'center',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: theme.border
              }}>
                <Text style={{ fontSize: 32 }}>🎨</Text>
                <Text style={{ fontSize: 15, color: theme.textSecondary, marginTop: 8, fontWeight: '500' }}>
                  Creating magic...
                </Text>
              </View>
            )}
            <Text style={{ 
              color: message.isAI ? (message.isError ? '#ff4444' : theme.text) : 'white',
              fontSize: 16,
              fontStyle: message.isLoading ? 'italic' : 'normal',
              lineHeight: 22,
              fontWeight: message.isAI ? '400' : '500'
            }}>
              {message.text}
            </Text>
            
            {/* Show retry button for errors */}
            {message.isError && message.showRetry && (
              <TouchableOpacity 
                style={{
                  backgroundColor: theme.accent,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 16,
                  marginTop: 12,
                  alignSelf: 'flex-start'
                }}
                onPress={() => {
                  // Retry the last message
                  if (inputText.trim()) {
                    sendMessage();
                  }
                }}
                activeOpacity={0.8}
              >
                <Text style={{
                  color: 'white',
                  fontSize: 14,
                  fontWeight: '600'
                }}>
                  🔄 Retry
                </Text>
              </TouchableOpacity>
            )}
            
            <Text style={{ 
              color: message.isAI ? theme.textSecondary : 'rgba(255,255,255,0.7)',
              fontSize: 12,
              marginTop: 8,
              fontWeight: '400'
            }}>
              {message.timestamp}
            </Text>
          </View>
        ))}
      </ScrollView>
      
      {/* Quick Edit Presets - Only show if enabled in settings */}
      {appSettings.showPresets && (
        <View style={{ 
          paddingHorizontal: 20, 
          paddingVertical: 16,
          borderTopWidth: 1, 
          borderTopColor: theme.border,
          backgroundColor: theme.secondary
        }}>
          <Text style={{ 
            fontSize: 16, 
            fontWeight: '700', 
            color: theme.text, 
            marginBottom: 12,
            letterSpacing: -0.3
          }}>
            Quick Actions
          </Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -4 }}
            contentContainerStyle={{ paddingHorizontal: 4 }}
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
                  backgroundColor: theme.primary,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderRadius: 16,
                  marginRight: 12,
                  borderWidth: 1,
                  borderColor: theme.border,
                  alignItems: 'center',
                  minWidth: 80,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3
                }}
                onPress={() => {
                  if (!isLoading) {
                    setInputText(preset.prompt);
                    setTimeout(() => sendMessage(preset.text), 100);
                  }
                }}
                disabled={isLoading}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 20, marginBottom: 4 }}>{preset.emoji}</Text>
                <Text style={{ 
                  fontSize: 12, 
                  color: isLoading ? theme.textTertiary : theme.text,
                  fontWeight: '600',
                  textAlign: 'center'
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
        padding: 20, 
        paddingTop: 16,
        backgroundColor: theme.secondary,
        alignItems: 'flex-end',
        borderTopWidth: 1,
        borderTopColor: theme.border
      }}>
        <TextInput
          ref={textInputRef}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: theme.border,
            backgroundColor: theme.primary,
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            marginRight: 12,
            maxHeight: 100,
            color: theme.text,
            fontWeight: '400'
          }}
          placeholder="Describe your photo edit..."
          placeholderTextColor={theme.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          returnKeyType="send"
          onSubmitEditing={sendMessage}
          blurOnSubmit={true}
        />
        <TouchableOpacity
          style={{
            backgroundColor: isLoading ? theme.tertiary : theme.accent,
            borderRadius: 20,
            paddingHorizontal: 20,
            paddingVertical: 12,
            shadowColor: theme.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isLoading ? 0 : 0.3,
            shadowRadius: 8,
            elevation: isLoading ? 0 : 6
          }}
          onPress={sendMessage}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <Text style={{ 
            color: 'white', 
            fontWeight: '700',
            fontSize: 16
          }}>
            {isLoading ? '✨' : '🚀'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Back Button */}
      <TouchableOpacity 
        style={{ 
          position: 'absolute',
          top: 65,
          left: 20,
          padding: 12,
          backgroundColor: theme.accent + '20',
          borderRadius: 20,
          borderWidth: 1,
          borderColor: theme.border
        }}
        onPress={() => router.back()}
        activeOpacity={0.8}
      >
        <Text style={{ color: theme.accent, fontSize: 16, fontWeight: '600' }}>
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
            bottom: 60,
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: '100%',
            paddingHorizontal: 30
          }}>
            <TouchableOpacity
              style={{
                backgroundColor: theme.accent,
                padding: 18,
                borderRadius: 20,
                minWidth: 140,
                alignItems: 'center',
                shadowColor: theme.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.4,
                shadowRadius: 12,
                elevation: 8
              }}
              onPress={() => {
                saveImageToGallery(selectedImage);
                closeImageModal();
              }}
              activeOpacity={0.8}
            >
              <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                💾 Save Photo
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                backgroundColor: 'rgba(255,255,255,0.15)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.3)',
                padding: 18,
                borderRadius: 20,
                minWidth: 140,
                alignItems: 'center'
              }}
              onPress={closeImageModal}
              activeOpacity={0.8}
            >
              <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>
                ✕ Close
              </Text>
            </TouchableOpacity>
          </View>

          {/* Close button in top corner */}
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: 60,
              right: 24,
              backgroundColor: 'rgba(0,0,0,0.6)',
              borderRadius: 20,
              padding: 12,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.2)'
            }}
            onPress={closeImageModal}
            activeOpacity={0.8}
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