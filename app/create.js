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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { OpenAIService } from '../utils/openaiService';
import { UsageTracker } from '../utils/usageTracker';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function Create() {
  const { theme } = useTheme();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm your AI image creator. Describe what you'd like me to create! For example: 'a sunset over mountains' or 'a cute cat wearing a hat' or 'abstract art with blue and gold colors'",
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
  const [sessionId] = useState(`create_session_${Date.now()}`);
  const [appSettings, setAppSettings] = useState({
    showPresets: true,
    enableHistory: true,
    imageQuality: 'standard'
  });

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

  useEffect(() => {
    loadAppSettings();
  }, []);

  const openImageModal = (imageUri) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const closeImageModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  const sendMessage = async (presetUsed = null) => {
    if (inputText.trim() && !isLoading) {
      // Check usage limits before processing
      const canEdit = await UsageTracker.canEdit();
      if (!canEdit) {
        Alert.alert(
          'Usage Limit Reached', 
          'You\'ve reached your creation limit. Upgrade to Premium for more creations!',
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
        text: "🎨 AI is creating your image...",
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
        // Content moderation check
        const moderation = await OpenAIService.moderatePrompt(currentInput);
        if (moderation.flagged) {
          const errorResponse = {
            id: messages.length + 2,
            text: OpenAIService.getBlockedPromptMessage(moderation.reason),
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
          
          setIsLoading(false);
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 100);
          return;
        }

        // Enhance prompt with GPT-5
        const enhancedPrompt = await OpenAIService.enhancePrompt(currentInput);
        console.log('Enhanced prompt:', enhancedPrompt);

        // Generate image with OpenAI
        const imageQuality = appSettings.imageQuality === 'high' ? 'hd' : 'standard';
        const result = await OpenAIService.generateImage(enhancedPrompt, {
          model: 'gpt-image-1', // Use latest model
          quality: imageQuality,
          size: '1024x1024',
          style: 'natural'
        });

        if (!result.success) {
          throw new Error(result.error);
        }

        // Track usage
        const cost = OpenAIService.estimateCost(imageQuality, '1024x1024');
        await UsageTracker.recordEdit('image_creation', cost);

        // Success response with image
        const successResponse = {
          id: messages.length + 2,
          text: `✨ Here's your created image! I enhanced your prompt to: "${enhancedPrompt}"`,
          isAI: true,
          timestamp: new Date().toLocaleTimeString(),
          generatedImage: result.imageUrl,
          originalPrompt: currentInput,
          enhancedPrompt: enhancedPrompt,
          showRetry: true
        };
        
        setMessages(prev => {
          const newMessages = [...prev];
          const loadingIndex = newMessages.findIndex(msg => msg.isLoading);
          if (loadingIndex !== -1) {
            newMessages[loadingIndex] = successResponse;
          } else {
            newMessages.push(successResponse);
          }
          return newMessages;
        });

        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);

      } catch (error) {
        console.error('Image creation error:', error);
        
        let errorMessage = "❌ Sorry, I couldn't create that image. Please try again with a different description.";
        let showRetryButton = true;

        if (error.message?.includes('content policy')) {
          errorMessage = "🚫 This image cannot be created due to our content policy.\n\nPlease try a family-friendly creative description.";
          showRetryButton = false;
        } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
          errorMessage = "⏳ We've hit our creation limit. Please try again in a moment.";
        } else if (error.message?.includes('network') || error.message?.includes('timeout')) {
          errorMessage = "🌐 Network error. Check your connection and try again.";
        }

        const errorResponse = {
          id: messages.length + 2,
          text: errorMessage,
          isAI: true,
          timestamp: new Date().toLocaleTimeString(),
          isError: true,
          showRetry: showRetryButton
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
      } finally {
        setIsLoading(false);
      }
    }
  };

  const retryLastPrompt = () => {
    // Find the last user message
    const lastUserMessage = [...messages].reverse().find(msg => !msg.isAI);
    if (lastUserMessage) {
      setInputText(lastUserMessage.text);
      textInputRef.current?.focus();
    }
  };

  // Creative preset prompts - Most popular 2025 AI art styles
  const presetPrompts = [
    { text: "Studio Ghibli style, magical forest with spirits", icon: "🌿" },
    { text: "Cyberpunk style, neon-lit futuristic cityscape", icon: "🌃" },
    { text: "Anime style, character with expressive eyes", icon: "✨" },
    { text: "Pixar 3D style, cute animated character", icon: "🎪" },
    { text: "Watercolor style, dreamy landscape painting", icon: "🎨" },
    { text: "Victorian royalty style, elegant portrait", icon: "👑" },
    { text: "Surrealist style, dreamlike impossible world", icon: "🌀" },
    { text: "Oil painting style, classical art masterpiece", icon: "🖼️" }
  ];

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: theme.primary }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle={theme.statusBarStyle} />
      
      {/* Header */}
      <View style={{
        backgroundColor: theme.secondary,
        paddingTop: 80,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: theme.border
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: theme.accent, fontSize: 16, fontWeight: '600' }}>← Back</Text>
          </TouchableOpacity>
          <Text style={{ 
            fontSize: 20, 
            fontWeight: '700', 
            color: theme.text,
            textAlign: 'center',
            flex: 1
          }}>
            Create Image
          </Text>
          <View style={{ width: 50 }} />
        </View>
      </View>

      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View 
            key={message.id}
            style={{
              marginBottom: 16,
              alignSelf: message.isAI ? 'flex-start' : 'flex-end',
              maxWidth: '85%'
            }}
          >
            <View style={{
              backgroundColor: message.isAI ? theme.secondary : theme.accent,
              padding: 16,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: message.isError ? '#ff4444' : theme.border
            }}>
              <Text style={{
                color: message.isAI ? theme.text : 'white',
                fontSize: 15,
                lineHeight: 22
              }}>
                {message.text}
              </Text>
              
              {message.generatedImage && (
                <TouchableOpacity 
                  onPress={() => openImageModal(message.generatedImage)}
                  style={{ marginTop: 12 }}
                >
                  <Image
                    source={{ uri: message.generatedImage }}
                    style={{
                      width: 200,
                      height: 200,
                      borderRadius: 12,
                      backgroundColor: theme.tertiary
                    }}
                    resizeMode="cover"
                  />
                  <View style={{
                    position: 'absolute',
                    bottom: 8,
                    right: 8,
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8
                  }}>
                    <Text style={{ color: 'white', fontSize: 12 }}>Tap to view</Text>
                  </View>
                </TouchableOpacity>
              )}

              {message.showRetry && (
                <TouchableOpacity
                  style={{
                    marginTop: 12,
                    padding: 8,
                    backgroundColor: theme.accent + '20',
                    borderRadius: 8,
                    alignSelf: 'flex-start'
                  }}
                  onPress={retryLastPrompt}
                >
                  <Text style={{ color: theme.accent, fontSize: 14, fontWeight: '600' }}>
                    🔄 Try Again
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            
            <Text style={{
              fontSize: 11,
              color: theme.textTertiary,
              marginTop: 4,
              alignSelf: message.isAI ? 'flex-start' : 'flex-end'
            }}>
              {message.timestamp}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Creative Presets */}
      {appSettings.showPresets && (
        <View style={{
          paddingHorizontal: 20,
          paddingVertical: 12,
          backgroundColor: theme.secondary,
          borderTopWidth: 1,
          borderTopColor: theme.border
        }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 4 }}
          >
            {presetPrompts.map((preset, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  backgroundColor: theme.tertiary,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 12,
                  borderWidth: 1,
                  borderColor: theme.border
                }}
                onPress={() => {
                  setInputText(preset.text);
                  setTimeout(() => sendMessage(preset.text), 100);
                }}
              >
                <Text style={{ color: theme.text, fontSize: 14 }}>
                  {preset.icon} {preset.text}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Input Section */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        padding: 20,
        backgroundColor: theme.primary,
        borderTopWidth: 1,
        borderTopColor: theme.border
      }}>
        <TextInput
          ref={textInputRef}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: 25,
            paddingHorizontal: 20,
            paddingVertical: 12,
            marginRight: 12,
            backgroundColor: theme.secondary,
            color: theme.text,
            maxHeight: 100
          }}
          placeholder="Describe what you want to create..."
          placeholderTextColor={theme.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          onSubmitEditing={sendMessage}
          editable={!isLoading}
        />
        
        <TouchableOpacity
          style={{
            backgroundColor: theme.accent,
            borderRadius: 25,
            width: 50,
            height: 50,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: (!inputText.trim() || isLoading) ? 0.5 : 1
          }}
          onPress={sendMessage}
          disabled={!inputText.trim() || isLoading}
        >
          <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>
            {isLoading ? '⏳' : '→'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Image Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeImageModal}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.9)',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <TouchableOpacity
            style={{ position: 'absolute', top: 60, right: 20, zIndex: 1 }}
            onPress={closeImageModal}
          >
            <Text style={{ color: 'white', fontSize: 24, fontWeight: 'bold' }}>×</Text>
          </TouchableOpacity>
          
          {selectedImage && (
            <Image
              source={{ uri: selectedImage }}
              style={{
                width: width - 40,
                height: width - 40,
                borderRadius: 12
              }}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}