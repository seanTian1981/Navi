import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, AccessibilityInfo } from 'react-native';
import MainMenuScreen from './screens/MainMenuScreen';
import NavigationScreen from './screens/NavigationScreen';
import OCRScreen from './screens/OCRScreen';
import SettingsScreen from './screens/SettingsScreen';
import { DatabaseService } from './services/DatabaseService';

const Stack = createNativeStackNavigator();

export default function App() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await DatabaseService.initialize();
      setDbReady(true);
    } catch (error) {
      console.error('Failed to initialize app:', error);
    }
  };

  if (!dbReady) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>正在初始化应用...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            color: '#FFFFFF',
            fontSize: 20,
          },
          contentStyle: {
            backgroundColor: '#000000',
          },
        }}
      >
        <Stack.Screen
          name="MainMenu"
          component={MainMenuScreen}
          options={{ title: '声景校园' }}
        />
        <Stack.Screen
          name="Navigation"
          component={NavigationScreen}
          options={{ title: '校园导航' }}
        />
        <Stack.Screen
          name="OCR"
          component={OCRScreen}
          options={{ title: '文字识别' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: '设置' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});
