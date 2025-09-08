import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

export default function History() {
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
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      {/* Header */}
      <View style={{ 
        padding: 15, 
        paddingTop: 60,
        borderBottomWidth: 1, 
        borderBottomColor: '#e0e0e0',
        backgroundColor: '#f8f9fa'
      }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#333' }}>
          Chat History
        </Text>
        <Text style={{ fontSize: 14, color: '#666', marginTop: 5 }}>
          {sessions.length} saved conversations
        </Text>
      </View>

      {/* Sessions List */}
      <ScrollView 
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {sessions.length === 0 ? (
          <View style={{ 
            flex: 1, 
            justifyContent: 'center', 
            alignItems: 'center', 
            padding: 40,
            marginTop: 100
          }}>
            <Text style={{ fontSize: 50, marginBottom: 20 }}>💬</Text>
            <Text style={{ fontSize: 18, color: '#666', textAlign: 'center' }}>
              No chat history yet
            </Text>
            <Text style={{ fontSize: 14, color: '#999', textAlign: 'center', marginTop: 10 }}>
              Start a new chat session to see it here
            </Text>
          </View>
        ) : (
          sessions.map((session) => (
            <TouchableOpacity
              key={session.id}
              style={{
                flexDirection: 'row',
                padding: 15,
                borderBottomWidth: 1,
                borderBottomColor: '#f0f0f0',
                alignItems: 'center'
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
            >
              {/* Image thumbnail */}
              <Image
                source={{ uri: session.originalImageUri }}
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 8,
                  marginRight: 15,
                  backgroundColor: '#f0f0f0'
                }}
              />
              
              {/* Chat info */}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: '#333' }} numberOfLines={1}>
                  {getLastUserMessage(session.messages)}
                </Text>
                <Text style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
                  {session.messages.length} messages
                </Text>
                <Text style={{ fontSize: 12, color: '#999', marginTop: 2 }}>
                  {formatDate(session.updatedAt)}
                </Text>
              </View>

              {/* Delete button */}
              <TouchableOpacity
                style={{
                  padding: 10,
                  marginLeft: 10
                }}
                onPress={() => confirmDelete(session)}
              >
                <Text style={{ color: '#ff4444', fontSize: 18 }}>🗑️</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Back Button */}
      <TouchableOpacity 
        style={{ 
          position: 'absolute',
          top: 50,
          left: 15,
          padding: 8,
          backgroundColor: 'rgba(0,0,0,0.1)',
          borderRadius: 20
        }}
        onPress={() => router.back()}
      >
        <Text style={{ color: '#333', fontSize: 16 }}>
          ← Back
        </Text>
      </TouchableOpacity>
    </View>
  );
}