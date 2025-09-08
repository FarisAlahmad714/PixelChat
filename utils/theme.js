// Theme configuration for PixelChat
export const lightTheme = {
  // Backgrounds
  primary: '#ffffff',
  secondary: '#f8f9fa',
  tertiary: '#f0f0f0',
  
  // Text colors
  text: '#333333',
  textSecondary: '#666666',
  textTertiary: '#999999',
  
  // UI elements
  border: '#e0e0e0',
  accent: '#007AFF',
  success: '#28a745',
  warning: '#ffc107',
  error: '#dc3545',
  
  // Chat specific
  userMessage: '#007AFF',
  aiMessage: '#f0f0f0',
  userMessageText: '#ffffff',
  aiMessageText: '#333333',
  
  // Modal
  modalBackground: 'rgba(0,0,0,0.5)',
  
  // Status bar
  statusBarStyle: 'dark-content'
};

export const darkTheme = {
  // Backgrounds
  primary: '#1a1a1a',
  secondary: '#2d2d2d',
  tertiary: '#404040',
  
  // Text colors
  text: '#ffffff',
  textSecondary: '#cccccc',
  textTertiary: '#888888',
  
  // UI elements
  border: '#404040',
  accent: '#0a84ff',
  success: '#30d158',
  warning: '#ff9f0a',
  error: '#ff453a',
  
  // Chat specific
  userMessage: '#0a84ff',
  aiMessage: '#2d2d2d',
  userMessageText: '#ffffff',
  aiMessageText: '#ffffff',
  
  // Modal
  modalBackground: 'rgba(0,0,0,0.8)',
  
  // Status bar
  statusBarStyle: 'light-content'
};

export const getTheme = (isDark) => isDark ? darkTheme : lightTheme;