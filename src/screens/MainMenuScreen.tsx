import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  AccessibilityInfo,
  ScrollView,
  Alert,
} from 'react-native';
import { VoiceNavigationService } from '../services/VoiceNavigationService';
import { LocationService } from '../services/LocationService';

interface MainMenuScreenProps {
  navigation: any;
}

export default function MainMenuScreen({ navigation }: MainMenuScreenProps) {
  const [locationPermission, setLocationPermission] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await VoiceNavigationService.initialize();

      const hasLocationPermission = await LocationService.requestLocationPermission();
      setLocationPermission(hasLocationPermission);

      if (hasLocationPermission) {
        await VoiceNavigationService.speak('欢迎使用声景校园');
      } else {
        Alert.alert(
          '权限提示',
          '需要位置权限才能使用导航功能',
          [{ text: '确定' }]
        );
      }
    } catch (error) {
      console.error('App initialization error:', error);
    }
  };

  const navigateToNavigation = async () => {
    await VoiceNavigationService.speak('进入校园导航');
    navigation.navigate('Navigation');
  };

  const navigateToOCR = async () => {
    await VoiceNavigationService.speak('进入文字识别');
    navigation.navigate('OCR');
  };

  const navigateToSettings = async () => {
    await VoiceNavigationService.speak('进入设置');
    navigation.navigate('Settings');
  };

  return (
    <ScrollView style={styles.container} accessible={true}>
      <View style={styles.contentContainer}>
        <Text
          style={styles.title}
          accessibilityLabel="声景校园主菜单"
          accessibilityRole="header"
        >
          声景校园
        </Text>

        <Text style={styles.subtitle}>
          专为盲人大学生设计的校园导航和文字识别应用
        </Text>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={navigateToNavigation}
          accessible={true}
          accessibilityLabel="校园导航"
          accessibilityHint="点击进入校园导航功能，使用语音引导在校园内导航"
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>📍 校园导航</Text>
          <Text style={styles.buttonDescription}>语音导航，轻松找到目的地</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={navigateToOCR}
          accessible={true}
          accessibilityLabel="文字识别"
          accessibilityHint="点击启动摄像头识别周围文字并朗读"
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>📖 文字识别</Text>
          <Text style={styles.buttonDescription}>实时识别并朗读周围文字</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={navigateToSettings}
          accessible={true}
          accessibilityLabel="应用设置"
          accessibilityHint="点击进入应用设置，调整语音速度等"
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>⚙️ 应用设置</Text>
          <Text style={styles.buttonDescription}>调整语音速度、音量等设置</Text>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>功能说明</Text>
          <Text style={styles.infoText}>
            • 校园导航：离线地图、语音引导、实时导航
          </Text>
          <Text style={styles.infoText}>
            • 文字识别：摄像头识别、自动朗读、支持中英文
          </Text>
          <Text style={styles.infoText}>
            • 应用设置：语音速度、音量、无障碍选项
          </Text>
        </View>

        <Text style={styles.versionText}>版本 1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 30,
    textAlign: 'center',
  },
  menuButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  buttonDescription: {
    fontSize: 14,
    color: '#AAAAAA',
  },
  infoContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 20,
    marginTop: 30,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#AAAAAA',
    marginBottom: 8,
    lineHeight: 20,
  },
  versionText: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    marginTop: 40,
  },
});
