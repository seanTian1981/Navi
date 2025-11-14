import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { RNCamera } from 'react-native-camera';
import { OCRService, TextRecognitionResult } from '../services/OCRService';
import { VoiceNavigationService } from '../services/VoiceNavigationService';

interface OCRScreenProps {
  navigation: any;
}

export default function OCRScreen({ navigation }: OCRScreenProps) {
  const [cameraPermission, setCameraPermission] = useState(false);
  const [recognitionResult, setRecognitionResult] = useState<TextRecognitionResult | null>(null);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const cameraRef = React.useRef<RNCamera>(null);

  useEffect(() => {
    requestCameraPermission();
    VoiceNavigationService.initialize();
  }, []);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const permission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: '声景校园需要摄像头权限',
            message: '为了识别文字，我们需要访问您的摄像头',
            buttonNeutral: '稍后询问',
            buttonNegative: '取消',
            buttonPositive: '确定',
          }
        );

        if (permission === PermissionsAndroid.RESULTS.GRANTED) {
          setCameraPermission(true);
          await VoiceNavigationService.speak('摄像头已就绪');
        } else {
          Alert.alert('权限拒绝', '需要摄像头权限才能使用文字识别功能');
          await VoiceNavigationService.speak('需要摄像头权限');
        }
      } catch (error) {
        console.error('Camera permission request failed:', error);
      }
    } else {
      setCameraPermission(true);
    }
  };

  const handleStartRecognition = async () => {
    if (!cameraPermission) {
      await requestCameraPermission();
      return;
    }

    setIsCameraActive(true);
    setIsRecognizing(true);
    await VoiceNavigationService.speak('摄像头已启动，请对准文字');
  };

  const handleCaptureImage = async () => {
    if (!cameraRef.current) {
      return;
    }

    try {
      setIsRecognizing(true);
      await VoiceNavigationService.speak('正在识别文字...');

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
      });

      if (photo.uri) {
        const result = await OCRService.recognizeTextFromImage(photo.uri);

        if (result && result.text) {
          setRecognitionResult(result);
          await VoiceNavigationService.speak(result.text);
        } else {
          await VoiceNavigationService.speak('未能识别到文字，请重试');
        }
      }
    } catch (error) {
      console.error('Image capture error:', error);
      Alert.alert('错误', '拍照失败，请重试');
      await VoiceNavigationService.speak('拍照失败');
    } finally {
      setIsRecognizing(false);
    }
  };

  const handleStopRecognition = async () => {
    setIsCameraActive(false);
    setIsRecognizing(false);
    await VoiceNavigationService.speak('摄像头已关闭');
  };

  const handleRepeatRecognition = async () => {
    if (recognitionResult) {
      await OCRService.repeatLastRecognition();
    } else {
      await VoiceNavigationService.speak('没有识别结果');
    }
  };

  const handleClearResult = async () => {
    setRecognitionResult(null);
    await VoiceNavigationService.speak('识别结果已清除');
  };

  const handleContinuousRecognition = async () => {
    if (!cameraPermission) {
      await requestCameraPermission();
      return;
    }

    setIsCameraActive(true);
    setIsRecognizing(true);
    await VoiceNavigationService.speak('连续识别模式已启动，将每2秒识别一次文字');

    const stopReading = await OCRService.readContinuously(
      async (result) => {
        setRecognitionResult(result);
      },
      2000
    );
  };

  const handleCopyText = () => {
    if (recognitionResult && recognitionResult.text) {
      Alert.alert('提示', '文字已复制到剪贴板');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.contentContainer}>
        {!isCameraActive ? (
          <>
            <Text style={styles.title}>文字识别模式</Text>

            <View style={styles.instructionContainer}>
              <Text style={styles.instructionTitle}>使用说明</Text>
              <Text style={styles.instructionText}>
                1. 点击"启动摄像头"按钮开始识别
              </Text>
              <Text style={styles.instructionText}>
                2. 将摄像头对准要识别的文字
              </Text>
              <Text style={styles.instructionText}>
                3. 系统将自动识别并朗读文字内容
              </Text>
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleStartRecognition}
              accessible={true}
              accessibilityLabel="启动摄像头"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>📹 启动摄像头</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleContinuousRecognition}
              accessible={true}
              accessibilityLabel="连续识别模式"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>🔄 连续识别模式</Text>
            </TouchableOpacity>

            {recognitionResult && (
              <>
                <View style={styles.resultContainer}>
                  <Text style={styles.resultTitle}>识别结果</Text>
                  <Text style={styles.resultText}>{recognitionResult.text}</Text>
                  <Text style={styles.resultTime}>
                    识别时间：{new Date(recognitionResult.timestamp).toLocaleTimeString()}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.tertiaryButton}
                  onPress={handleRepeatRecognition}
                  accessible={true}
                  accessibilityLabel="重复朗读"
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonText}>🔊 重复朗读</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.tertiaryButton}
                  onPress={handleCopyText}
                  accessible={true}
                  accessibilityLabel="复制文字"
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonText}>📋 复制文字</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.dangerButton}
                  onPress={handleClearResult}
                  accessible={true}
                  accessibilityLabel="清除结果"
                  accessibilityRole="button"
                >
                  <Text style={styles.buttonText}>🗑️ 清除结果</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        ) : (
          <>
            <View style={styles.cameraContainer}>
              {cameraPermission ? (
                <RNCamera
                  ref={cameraRef}
                  style={styles.camera}
                  type={RNCamera.Constants.Type.back}
                  flashMode={RNCamera.Constants.FlashMode.off}
                  captureAudio={false}
                />
              ) : (
                <View style={styles.cameraPlaceholder}>
                  <Text style={styles.placeholderText}>摄像头不可用</Text>
                </View>
              )}
            </View>

            <Text style={styles.recognizingText}>
              {isRecognizing ? '正在识别中...' : '准备识别'}
            </Text>

            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleCaptureImage}
              disabled={isRecognizing}
              accessible={true}
              accessibilityLabel="拍照识别"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>📸 拍照识别</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dangerButton}
              onPress={handleStopRecognition}
              accessible={true}
              accessibilityLabel="关闭摄像头"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>❌ 关闭摄像头</Text>
            </TouchableOpacity>

            {recognitionResult && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>识别结果</Text>
                <Text style={styles.resultText}>{recognitionResult.text}</Text>
              </View>
            )}
          </>
        )}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  instructionContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  instructionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 13,
    color: '#AAAAAA',
    marginBottom: 8,
    lineHeight: 18,
  },
  primaryButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
  },
  secondaryButton: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
  },
  tertiaryButton: {
    backgroundColor: '#FF9800',
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  dangerButton: {
    backgroundColor: '#F44336',
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
  },
  cameraContainer: {
    height: 300,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 20,
  },
  camera: {
    flex: 1,
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
  },
  placeholderText: {
    color: '#AAAAAA',
    fontSize: 16,
  },
  recognizingText: {
    fontSize: 14,
    color: '#FFC107',
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  captureButton: {
    backgroundColor: '#FFC107',
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
  },
  resultContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  resultText: {
    fontSize: 14,
    color: '#4CAF50',
    lineHeight: 20,
    marginBottom: 10,
  },
  resultTime: {
    fontSize: 12,
    color: '#888888',
  },
});
