import React from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { router } from 'expo-router';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App crashed:', error, errorInfo);
    
    // You could log this to a crash reporting service here
    // Example: Crashlytics.recordError(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ 
          flex: 1, 
          backgroundColor: '#ffffff',
          justifyContent: 'center', 
          alignItems: 'center',
          padding: 30
        }}>
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          
          <Text style={{ fontSize: 64, marginBottom: 20 }}>😵</Text>
          
          <Text style={{ 
            fontSize: 24, 
            fontWeight: 'bold', 
            color: '#333',
            textAlign: 'center',
            marginBottom: 12
          }}>
            Oops! Something went wrong
          </Text>
          
          <Text style={{ 
            fontSize: 16, 
            color: '#666',
            textAlign: 'center',
            lineHeight: 24,
            marginBottom: 40
          }}>
            The app encountered an unexpected error.{'\n'}Don't worry, your data is safe!
          </Text>

          <TouchableOpacity
            style={{
              backgroundColor: '#007AFF',
              paddingHorizontal: 32,
              paddingVertical: 16,
              borderRadius: 16,
              marginBottom: 16,
              shadowColor: '#007AFF',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6
            }}
            onPress={() => {
              this.setState({ hasError: false, error: null });
              // Navigate to home screen
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/');
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={{ 
              color: 'white', 
              fontSize: 16, 
              fontWeight: '700',
              textAlign: 'center'
            }}>
              🏠 Go to Home
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: 'transparent',
              paddingHorizontal: 32,
              paddingVertical: 16,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: '#007AFF'
            }}
            onPress={() => {
              this.setState({ hasError: false, error: null });
            }}
            activeOpacity={0.8}
          >
            <Text style={{ 
              color: '#007AFF', 
              fontSize: 16, 
              fontWeight: '600',
              textAlign: 'center'
            }}>
              🔄 Try Again
            </Text>
          </TouchableOpacity>

          {__DEV__ && (
            <View style={{ 
              marginTop: 30,
              padding: 16,
              backgroundColor: '#f5f5f5',
              borderRadius: 8,
              width: '100%'
            }}>
              <Text style={{ 
                fontSize: 12, 
                color: '#666',
                fontFamily: 'monospace'
              }}>
                Debug: {this.state.error?.toString()}
              </Text>
            </View>
          )}
        </View>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;