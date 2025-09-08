import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';

export default function History() {
  const { theme } = useTheme();
  const [sessions, setSessions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadChatSessions = async () => {
    try {
      const sessionsData = await AsyncStorage.getItem('chat_sessions');
      if (sessionsData) {
        const parsedSessions = JSON.parse(sessionsData);
        setSessions(parsedSessions);
        console.log('Loaded', parsedSessions.length, 'chat sessions');
      }
    } catch (error) {
      console.error('Error loading chat sessions:', error);
    }
  };

  const deleteChatSession = async (sessionId) => {
    try {
      // Remove individual session
      await AsyncStorage.removeItem(`chat_${sessionId}`);
      
      // Update sessions list
      const updatedSessions = sessions.filter(s => s.id !== sessionId);
      setSessions(updatedSessions);
      await AsyncStorage.setItem('chat_sessions', JSON.stringify(updatedSessions));
      
      console.log('Deleted session:', sessionId);
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  };

  const confirmDelete = (session) => {
    Alert.alert(
      'Delete Chat',
      'Are you sure you want to delete this chat session?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteChatSession(session.id) }
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getLastUserMessage = (messages) => {
    const userMessages = messages.filter(msg => !msg.isAI);
    return userMessages.length > 0 ? userMessages[userMessages.length - 1].text : 'No messages';
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChatSessions();
    setRefreshing(false);
  };

  useEffect(() => {
    loadChatSessions();
  }, []);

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
          letterSpacing: -1
        }}>
          Chat History
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          marginTop: 8,
          fontWeight: '400'
        }}>
          {sessions.length} saved conversations
        </Text>
      </View>

      {/* Sessions List */}
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ 
          padding: 24,
          paddingBottom: 100,
          ...(sessions.length === 0 && { 
            flex: 1, 
            justifyContent: 'center', 
            alignItems: 'center' 
          })
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {sessions.length === 0 ? (
          <View style={{ 
            alignItems: 'center',
            paddingVertical: 60
          }}>
            <Text style={{ fontSize: 72, marginBottom: 24 }}>💬</Text>
            <Text style={{ 
              fontSize: 22, 
              fontWeight: '600',
              color: theme.text, 
              textAlign: 'center',
              marginBottom: 12
            }}>
              No chat history yet
            </Text>
            <Text style={{ 
              fontSize: 16, 
              color: theme.textSecondary, 
              textAlign: 'center',
              lineHeight: 24
            }}>
              Start editing photos to see your{'\n'}conversations appear here
            </Text>
          </View>
        ) : (
          sessions.map((session, index) => (
            <TouchableOpacity
              key={session.id}
              style={{
                backgroundColor: theme.secondary,
                borderRadius: 20,
                padding: 20,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: theme.border,
                flexDirection: 'row',
                alignItems: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.08,
                shadowRadius: 8,
                elevation: 4
              }}
              onPress={() => {
                router.push({
                  pathname: '/chat',
                  params: { 
                    imageUri: session.originalImageUri, 
                    sessionId: session.id 
                  }
                });
              }}
              activeOpacity={0.7}
            >
              {/* Image thumbnail */}
              <View style={{
                borderRadius: 16,
                overflow: 'hidden',
                marginRight: 16,
                borderWidth: 1,
                borderColor: theme.border
              }}>
                <Image
                  source={{ uri: session.originalImageUri }}
                  style={{
                    width: 70,
                    height: 70,
                    backgroundColor: theme.tertiary
                  }}
                />
              </View>
              
              {/* Chat info */}
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 17, 
                  fontWeight: '700', 
                  color: theme.text,
                  marginBottom: 6
                }} numberOfLines={1}>
                  {getLastUserMessage(session.messages)}
                </Text>
                <Text style={{ 
                  fontSize: 14, 
                  color: theme.textSecondary, 
                  marginBottom: 4,
                  fontWeight: '500'
                }}>
                  {session.messages.length} messages
                </Text>
                <Text style={{ 
                  fontSize: 13, 
                  color: theme.textTertiary,
                  fontWeight: '400'
                }}>
                  {formatDate(session.updatedAt)}
                </Text>
              </View>

              {/* Delete button */}
              <TouchableOpacity
                style={{
                  backgroundColor: '#ff444420',
                  borderRadius: 12,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: '#ff444440'
                }}
                onPress={(e) => {
                  e.stopPropagation();
                  confirmDelete(session);
                }}
                activeOpacity={0.7}
              >
                <Text style={{ color: '#ff4444', fontSize: 16 }}>🗑️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Back Button */}
      <TouchableOpacity 
        style={{ 
          position: 'absolute',
          top: 95,
          right: 24,
          padding: 12,
          backgroundColor: theme.accent + '20',
          borderRadius: 20,
          borderWidth: 1,
          borderColor: theme.border
        }}
        onPress={() => router.back()}
        activeOpacity={0.8}
      >
        <Text style={{ 
          color: theme.accent, 
          fontSize: 16, 
          fontWeight: '600' 
        }}>
          Back →
        </Text>
      </TouchableOpacity>
    </View>
  );
}