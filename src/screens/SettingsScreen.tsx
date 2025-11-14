import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Slider,
  Alert,
} from 'react-native';
import { DatabaseService } from '../services/DatabaseService';
import { VoiceNavigationService } from '../services/VoiceNavigationService';

interface SettingsScreenProps {
  navigation: any;
}

interface AppSettings {
  voiceSpeed: number;
  voiceVolume: number;
  voicePitch: number;
  enableHapticFeedback: boolean;
  enableSoundEffects: boolean;
  darkMode: boolean;
  accessibilityMode: boolean;
  languagePreference: string;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const [settings, setSettings] = useState<AppSettings>({
    voiceSpeed: 0.8,
    voiceVolume: 0.8,
    voicePitch: 1.0,
    enableHapticFeedback: true,
    enableSoundEffects: true,
    darkMode: true,
    accessibilityMode: true,
    languagePreference: 'zh',
  });

  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const voiceSpeed = await DatabaseService.getUserPreference('voiceSpeed');
      const voiceVolume = await DatabaseService.getUserPreference('voiceVolume');
      const voicePitch = await DatabaseService.getUserPreference('voicePitch');
      const hapticFeedback = await DatabaseService.getUserPreference('enableHapticFeedback');
      const soundEffects = await DatabaseService.getUserPreference('enableSoundEffects');
      const accessibilityMode = await DatabaseService.getUserPreference('accessibilityMode');

      if (voiceSpeed) {
        setSettings((prev) => ({
          ...prev,
          voiceSpeed: parseFloat(voiceSpeed),
        }));
      }
      if (voiceVolume) {
        setSettings((prev) => ({
          ...prev,
          voiceVolume: parseFloat(voiceVolume),
        }));
      }
      if (voicePitch) {
        setSettings((prev) => ({
          ...prev,
          voicePitch: parseFloat(voicePitch),
        }));
      }
      if (hapticFeedback) {
        setSettings((prev) => ({
          ...prev,
          enableHapticFeedback: hapticFeedback === 'true',
        }));
      }
      if (soundEffects) {
        setSettings((prev) => ({
          ...prev,
          enableSoundEffects: soundEffects === 'true',
        }));
      }
      if (accessibilityMode) {
        setSettings((prev) => ({
          ...prev,
          accessibilityMode: accessibilityMode === 'true',
        }));
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      setIsSaving(true);

      await DatabaseService.saveUserPreference('voiceSpeed', settings.voiceSpeed.toString());
      await DatabaseService.saveUserPreference('voiceVolume', settings.voiceVolume.toString());
      await DatabaseService.saveUserPreference('voicePitch', settings.voicePitch.toString());
      await DatabaseService.saveUserPreference('enableHapticFeedback', settings.enableHapticFeedback.toString());
      await DatabaseService.saveUserPreference('enableSoundEffects', settings.enableSoundEffects.toString());
      await DatabaseService.saveUserPreference('accessibilityMode', settings.accessibilityMode.toString());

      await VoiceNavigationService.speak('设置已保存');
      Alert.alert('成功', '设置已保存');
    } catch (error) {
      console.error('Failed to save settings:', error);
      Alert.alert('错误', '保存设置失败');
      await VoiceNavigationService.speak('保存设置失败');
    } finally {
      setIsSaving(false);
    }
  };

  const handleVoiceSpeedChange = async (value: number) => {
    setSettings((prev) => ({ ...prev, voiceSpeed: value }));
    await VoiceNavigationService.speak(`语音速度已调整为${Math.round(value * 100)}%`);
  };

  const handleVoiceVolumeChange = async (value: number) => {
    setSettings((prev) => ({ ...prev, voiceVolume: value }));
    await VoiceNavigationService.speak(`音量已调整为${Math.round(value * 100)}%`);
  };

  const handleVoicePitchChange = async (value: number) => {
    setSettings((prev) => ({ ...prev, voicePitch: value }));
    await VoiceNavigationService.speak(`声调已调整`);
  };

  const handleToggleHapticFeedback = async (value: boolean) => {
    setSettings((prev) => ({ ...prev, enableHapticFeedback: value }));
    const status = value ? '已启用' : '已禁用';
    await VoiceNavigationService.speak(`触觉反馈${status}`);
  };

  const handleToggleSoundEffects = async (value: boolean) => {
    setSettings((prev) => ({ ...prev, enableSoundEffects: value }));
    const status = value ? '已启用' : '已禁用';
    await VoiceNavigationService.speak(`声音效果${status}`);
  };

  const handleToggleAccessibilityMode = async (value: boolean) => {
    setSettings((prev) => ({ ...prev, accessibilityMode: value }));
    const status = value ? '已启用' : '已禁用';
    await VoiceNavigationService.speak(`无障碍模式${status}`);
  };

  const handleTestVoice = async () => {
    await VoiceNavigationService.speak('这是语音测试。欢迎使用声景校园无障碍应用。');
  };

  const handleResetSettings = () => {
    Alert.alert('确认', '确定要重置所有设置吗？', [
      { text: '取消' },
      {
        text: '确定',
        onPress: async () => {
          setSettings({
            voiceSpeed: 0.8,
            voiceVolume: 0.8,
            voicePitch: 1.0,
            enableHapticFeedback: true,
            enableSoundEffects: true,
            darkMode: true,
            accessibilityMode: true,
            languagePreference: 'zh',
          });
          await VoiceNavigationService.speak('所有设置已重置');
        },
      },
    ]);
  };

  const handleAbout = async () => {
    Alert.alert(
      '关于声景校园',
      `
声景校园 v1.0.0

一款为盲人大学生设计的无障碍校园导航和文字识别应用。

功能特点：
• 离线校园地图和语音导航
• 实时文字识别和朗读
• 完整的无障碍支持
• 本地数据存储，无需网络

开发者：声景校园开发团队
许可证：MIT

© 2024 版权所有
      `,
      [{ text: '确定' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.contentContainer}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔊 语音设置</Text>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>语音速度</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.5}
              maximumValue={2}
              value={settings.voiceSpeed}
              onValueChange={handleVoiceSpeedChange}
              accessible={true}
              accessibilityLabel="语音速度调节滑块"
            />
            <Text style={styles.settingValue}>
              {Math.round(settings.voiceSpeed * 100)}%
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>音量</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.2}
              maximumValue={1}
              value={settings.voiceVolume}
              onValueChange={handleVoiceVolumeChange}
              accessible={true}
              accessibilityLabel="音量调节滑块"
            />
            <Text style={styles.settingValue}>
              {Math.round(settings.voiceVolume * 100)}%
            </Text>
          </View>

          <View style={styles.settingItem}>
            <Text style={styles.settingLabel}>声调</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.5}
              maximumValue={2}
              value={settings.voicePitch}
              onValueChange={handleVoicePitchChange}
              accessible={true}
              accessibilityLabel="声调调节滑块"
            />
            <Text style={styles.settingValue}>
              {Math.round(settings.voicePitch * 100)}%
            </Text>
          </View>

          <TouchableOpacity
            style={styles.testButton}
            onPress={handleTestVoice}
            accessible={true}
            accessibilityLabel="测试语音"
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>🔊 测试语音</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ 功能选项</Text>

          <View style={styles.toggleItem}>
            <Text style={styles.settingLabel}>触觉反馈</Text>
            <Switch
              value={settings.enableHapticFeedback}
              onValueChange={handleToggleHapticFeedback}
              accessible={true}
              accessibilityLabel="触觉反馈开关"
              accessibilityRole="switch"
            />
          </View>

          <View style={styles.toggleItem}>
            <Text style={styles.settingLabel}>声音效果</Text>
            <Switch
              value={settings.enableSoundEffects}
              onValueChange={handleToggleSoundEffects}
              accessible={true}
              accessibilityLabel="声音效果开关"
              accessibilityRole="switch"
            />
          </View>

          <View style={styles.toggleItem}>
            <Text style={styles.settingLabel}>无障碍模式</Text>
            <Switch
              value={settings.accessibilityMode}
              onValueChange={handleToggleAccessibilityMode}
              accessible={true}
              accessibilityLabel="无障碍模式开关"
              accessibilityRole="switch"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ 关于和帮助</Text>

          <TouchableOpacity
            style={styles.infoButton}
            onPress={handleAbout}
            accessible={true}
            accessibilityLabel="关于应用"
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>ℹ️ 关于应用</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💾 数据管理</Text>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveSettings}
            disabled={isSaving}
            accessible={true}
            accessibilityLabel="保存设置"
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              {isSaving ? '保存中...' : '💾 保存设置'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleResetSettings}
            accessible={true}
            accessibilityLabel="重置设置"
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>🔄 重置设置</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            声景校园 v1.0.0
          </Text>
          <Text style={styles.footerText}>
            为盲人大学生设计的无障碍校园导航应用
          </Text>
        </View>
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
  section: {
    marginBottom: 24,
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  settingItem: {
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
    fontWeight: '600',
  },
  slider: {
    width: '100%',
    height: 40,
    marginVertical: 8,
  },
  settingValue: {
    fontSize: 12,
    color: '#4CAF50',
    textAlign: 'right',
  },
  toggleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 8,
  },
  testButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  infoButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 12,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  resetButton: {
    backgroundColor: '#FF9800',
    borderRadius: 8,
    padding: 12,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  footerContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 4,
    textAlign: 'center',
  },
});
