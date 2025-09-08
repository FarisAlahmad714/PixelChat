import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Switch, 
  Alert,
  Modal,
  Dimensions,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useTheme } from '../context/ThemeContext';
import { UsageTracker, TIERS } from '../utils/usageTracker';

const { width } = Dimensions.get('window');

export default function Settings() {
  const { isDark, theme, toggleTheme } = useTheme();
  
  // Settings state
  const [settings, setSettings] = useState({
    imageQuality: 'high', // high, medium, low
    showPresets: true,
    enableHistory: true,
    darkMode: false,
    aiModel: 'gemini-2.5-flash-image-preview', // could add more models later
    maxHistoryItems: 50,
    compressionLevel: 0.9
  });

  const [modalVisible, setModalVisible] = useState(null); // which modal is open
  const [storageInfo, setStorageInfo] = useState({ chatSessions: 0, totalSize: 0 });
  const [usageStats, setUsageStats] = useState(null);
  const [currentTier, setCurrentTier] = useState('FREE');

  // Load settings on mount
  useEffect(() => {
    loadSettings();
    getStorageInfo();
    loadUsageStats();
  }, []);

  const loadUsageStats = async () => {
    const stats = await UsageTracker.getUsageStats();
    const tier = await UsageTracker.getCurrentTier();
    setUsageStats(stats);
    setCurrentTier(tier);
  };

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('app_settings');
      if (savedSettings) {
        setSettings({ ...settings, ...JSON.parse(savedSettings) });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings) => {
    try {
      await AsyncStorage.setItem('app_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  const getStorageInfo = async () => {
    try {
      const sessionsData = await AsyncStorage.getItem('chat_sessions');
      const sessions = sessionsData ? JSON.parse(sessionsData) : [];
      
      // Calculate approximate storage size
      let totalSize = 0;
      for (const session of sessions) {
        totalSize += JSON.stringify(session).length;
      }
      
      setStorageInfo({ 
        chatSessions: sessions.length, 
        totalSize: totalSize / 1024 // Convert to KB
      });
    } catch (error) {
      console.error('Error getting storage info:', error);
    }
  };

  const clearChatHistory = () => {
    Alert.alert(
      'Clear Chat History',
      'Are you sure you want to delete all chat history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear all chat sessions
              await AsyncStorage.removeItem('chat_sessions');
              
              // Clear individual session files
              const keys = await AsyncStorage.getAllKeys();
              const chatKeys = keys.filter(key => key.startsWith('chat_'));
              await AsyncStorage.multiRemove(chatKeys);
              
              setStorageInfo({ chatSessions: 0, totalSize: 0 });
              Alert.alert('Success', 'Chat history cleared');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear chat history');
            }
          }
        }
      ]
    );
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Reset all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            const defaultSettings = {
              imageQuality: 'high',
              showPresets: true,
              enableHistory: true,
              darkMode: false,
              aiModel: 'gemini-2.5-flash-image-preview',
              maxHistoryItems: 50,
              compressionLevel: 0.9
            };
            saveSettings(defaultSettings);
            Alert.alert('Success', 'Settings reset to defaults');
          }
        }
      ]
    );
  };

  const SettingRow = ({ title, subtitle, rightContent, onPress, isLast = false }) => (
    <TouchableOpacity
      style={{
        backgroundColor: theme.primary,
        padding: 18,
        borderRadius: 16,
        marginBottom: isLast ? 0 : 12,
        borderWidth: 1,
        borderColor: theme.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2
      }}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.text }}>
          {title}
        </Text>
        {subtitle && (
          <Text style={{ 
            fontSize: 14, 
            color: theme.textSecondary, 
            marginTop: 6,
            lineHeight: 20
          }}>
            {subtitle}
          </Text>
        )}
      </View>
      {rightContent}
    </TouchableOpacity>
  );

  const QualityModal = () => (
    <Modal
      visible={modalVisible === 'quality'}
      transparent
      animationType="slide"
      onRequestClose={() => setModalVisible(null)}
    >
      <View style={{ 
        flex: 1, 
        backgroundColor: theme.modalBackground, 
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <View style={{
          backgroundColor: theme.primary,
          borderRadius: 16,
          padding: 24,
          width: width - 40,
          maxWidth: 400,
          borderWidth: 1,
          borderColor: theme.border
        }}>
          <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: theme.text }}>
            Image Quality
          </Text>
          
          {[
            { key: 'high', label: 'High Quality', subtitle: 'Best results, larger files' },
            { key: 'medium', label: 'Medium Quality', subtitle: 'Balanced quality and size' },
            { key: 'low', label: 'Low Quality', subtitle: 'Faster processing, smaller files' }
          ].map(option => (
            <TouchableOpacity
              key={option.key}
              style={{
                padding: 16,
                borderRadius: 12,
                marginBottom: 12,
                backgroundColor: settings.imageQuality === option.key ? theme.accent + '20' : theme.secondary,
                borderWidth: 1,
                borderColor: settings.imageQuality === option.key ? theme.accent : theme.border
              }}
              onPress={() => {
                saveSettings({ ...settings, imageQuality: option.key });
                setModalVisible(null);
              }}
            >
              <Text style={{ 
                fontSize: 16, 
                fontWeight: '600', 
                color: settings.imageQuality === option.key ? theme.accent : theme.text 
              }}>
                {option.label}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary, marginTop: 4 }}>
                {option.subtitle}
              </Text>
            </TouchableOpacity>
          ))}
          
          <TouchableOpacity
            style={{ 
              backgroundColor: theme.tertiary, 
              padding: 16, 
              borderRadius: 12, 
              marginTop: 8 
            }}
            onPress={() => setModalVisible(null)}
          >
            <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '600', color: theme.text }}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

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
          textAlign: 'center',
          letterSpacing: -1
        }}>
          Settings
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: theme.textSecondary, 
          textAlign: 'center', 
          marginTop: 8,
          fontWeight: '400'
        }}>
          Customize your PixelChat experience
        </Text>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Usage & Billing Section */}
        <View style={{
          backgroundColor: theme.secondary,
          borderRadius: 20,
          padding: 20,
          marginBottom: 24,
          borderWidth: 1,
          borderColor: theme.border
        }}>
          <Text style={{ 
            fontSize: 22, 
            fontWeight: '800', 
            color: theme.text, 
            marginBottom: 16,
            letterSpacing: -0.5
          }}>
            📊 Usage & Billing
          </Text>
        
          <SettingRow
            title={`Current Plan: ${TIERS[currentTier]?.name || 'Free'}`}
            subtitle={usageStats ? `${usageStats.totalEdits} total edits • $${usageStats.totalCost.toFixed(2)} generated` : 'Loading...'}
            rightContent={<Text style={{ color: theme.accent, fontSize: 16 }}>›</Text>}
            onPress={() => setModalVisible('billing')}
          />

          {usageStats && (
            <SettingRow
              title="Usage This Month"
              subtitle={currentTier === 'FREE' ? 
                `${usageStats.dailyEdits}/3 edits today` : 
                `${usageStats.monthlyEdits}/${TIERS[currentTier]?.monthlyLimit || '∞'} edits this month`}
              rightContent={
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: theme.textSecondary, fontSize: 14 }}>
                    {Math.round((currentTier === 'FREE' ? 
                      (usageStats.dailyEdits / 3) : 
                      (usageStats.monthlyEdits / (TIERS[currentTier]?.monthlyLimit || 1))) * 100)}%
                  </Text>
                </View>
              }
            />
          )}

          {usageStats && Object.keys(usageStats.mostUsedPresets).length > 0 && (
            <SettingRow
              title="Most Used Preset"
              subtitle={Object.entries(usageStats.mostUsedPresets)
                .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None'}
              rightContent={
                <Text style={{ color: theme.textTertiary, fontSize: 14 }}>
                  {Object.entries(usageStats.mostUsedPresets)
                    .sort(([,a], [,b]) => b - a)[0]?.[1] || 0}x
                </Text>
              }
              isLast
            />
          )}
        </View>

        {/* AI & Processing Section */}
        <View style={{
          backgroundColor: theme.secondary,
          borderRadius: 20,
          padding: 20,
          marginBottom: 24,
          borderWidth: 1,
          borderColor: theme.border
        }}>
          <Text style={{ 
            fontSize: 22, 
            fontWeight: '800', 
            color: theme.text, 
            marginBottom: 16,
            letterSpacing: -0.5
          }}>
            🤖 AI & Processing
          </Text>
        
          <SettingRow
            title="Image Quality"
            subtitle={`Currently: ${settings.imageQuality.charAt(0).toUpperCase() + settings.imageQuality.slice(1)}`}
            rightContent={<Text style={{ color: theme.accent, fontSize: 16 }}>›</Text>}
            onPress={() => setModalVisible('quality')}
          />

          <SettingRow
            title="Show Quick Presets"
            subtitle="Display editing shortcuts above chat"
            rightContent={
              <Switch
                value={settings.showPresets}
                onValueChange={(value) => saveSettings({ ...settings, showPresets: value })}
              />
            }
            isLast
          />
        </View>

        {/* Chat & History Section */}
        <View style={{
          backgroundColor: theme.secondary,
          borderRadius: 20,
          padding: 20,
          marginBottom: 24,
          borderWidth: 1,
          borderColor: theme.border
        }}>
          <Text style={{ 
            fontSize: 22, 
            fontWeight: '800', 
            color: theme.text, 
            marginBottom: 16,
            letterSpacing: -0.5
          }}>
            💬 Chat & History
          </Text>

          <SettingRow
            title="Enable Chat History"
            subtitle="Save conversations for later"
            rightContent={
              <Switch
                value={settings.enableHistory}
                onValueChange={(value) => saveSettings({ ...settings, enableHistory: value })}
              />
            }
          />

          <SettingRow
            title="Storage Info"
            subtitle={`${storageInfo.chatSessions} saved chats • ${Math.round(storageInfo.totalSize)}KB used`}
            rightContent={<Text style={{ color: theme.textSecondary, fontSize: 14 }}>ℹ️</Text>}
          />

          <SettingRow
            title="Clear Chat History"
            subtitle="Delete all saved conversations"
            rightContent={<Text style={{ color: '#ff4444', fontSize: 16 }}>🗑️</Text>}
            onPress={clearChatHistory}
            isLast
          />
        </View>

        {/* App Settings Section */}
        <View style={{
          backgroundColor: theme.secondary,
          borderRadius: 20,
          padding: 20,
          marginBottom: 24,
          borderWidth: 1,
          borderColor: theme.border
        }}>
          <Text style={{ 
            fontSize: 22, 
            fontWeight: '800', 
            color: theme.text, 
            marginBottom: 16,
            letterSpacing: -0.5
          }}>
            ⚙️ App Settings
          </Text>

          <SettingRow
            title="Dark Mode"
            subtitle="Toggle between light and dark themes"
            rightContent={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
              />
            }
          />

          <SettingRow
            title="Content Policy"
            subtitle="Community guidelines and safety"
            rightContent={<Text style={{ color: theme.accent, fontSize: 16 }}>›</Text>}
            onPress={() => router.push('/content-policy')}
          />

          <SettingRow
            title="Reset All Settings"
            subtitle="Restore default preferences"
            rightContent={<Text style={{ color: '#ff4444', fontSize: 16 }}>⚠️</Text>}
            onPress={resetSettings}
            isLast
          />
        </View>

        {/* App Info */}
        <View style={{
          backgroundColor: theme.secondary,
          padding: 28,
          borderRadius: 20,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: theme.border
        }}>
          <Text style={{ fontSize: 32, marginBottom: 12 }}>🎨</Text>
          <Text style={{ 
            fontSize: 24, 
            fontWeight: '800', 
            color: theme.text,
            letterSpacing: -0.5
          }}>
            PixelChat
          </Text>
          <Text style={{ 
            fontSize: 16, 
            color: theme.textSecondary, 
            marginTop: 8,
            fontWeight: '500'
          }}>
            AI Photo Editor v1.0
          </Text>
          <Text style={{ 
            fontSize: 14, 
            color: theme.textTertiary, 
            marginTop: 12, 
            textAlign: 'center',
            lineHeight: 20
          }}>
            Powered by Mithril Labs LLC
          </Text>
        </View>

      </ScrollView>

      {/* Back Button */}
      <View style={{ 
        padding: 24, 
        backgroundColor: theme.primary,
        borderTopWidth: 1,
        borderTopColor: theme.border
      }}>
        <TouchableOpacity
          style={{
            backgroundColor: theme.accent,
            padding: 18,
            borderRadius: 16,
            alignItems: 'center',
            shadowColor: theme.accent,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 8
          }}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Text style={{ 
            color: 'white', 
            fontSize: 16, 
            fontWeight: '700' 
          }}>
            ← Back to Home
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <QualityModal />
    </View>
  );
}