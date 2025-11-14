import { RNMLKit } from 'react-native-ml-kit';
import { VoiceNavigationService } from './VoiceNavigationService';

export interface TextRecognitionResult {
  text: string;
  blocks: TextBlock[];
  confidence: number;
  timestamp: number;
}

export interface TextBlock {
  text: string;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  confidence: number;
}

export class OCRService {
  private static lastRecognitionResult: TextRecognitionResult | null = null;

  static async recognizeTextFromImage(imagePath: string): Promise<TextRecognitionResult | null> {
    try {
      const result = await RNMLKit.textRecognition(imagePath, {
        language: 'zh',
      });

      if (!result || !result.text) {
        return null;
      }

      const recognitionResult: TextRecognitionResult = {
        text: result.text,
        blocks: result.blocks || [],
        confidence: result.confidence || 0.8,
        timestamp: Date.now(),
      };

      this.lastRecognitionResult = recognitionResult;

      await VoiceNavigationService.speak(result.text);

      return recognitionResult;
    } catch (error) {
      console.error('Text recognition error:', error);
      return null;
    }
  }

  static async recognizeTextFromCamera(
    onTextDetected: (result: TextRecognitionResult) => void,
    onError?: (error: any) => void
  ): Promise<void> {
    try {
      const result = await RNMLKit.textRecognitionFromCamera({
        language: 'zh',
        autoRepeat: true,
        interval: 2000,
      });

      const recognitionResult: TextRecognitionResult = {
        text: result.text,
        blocks: result.blocks || [],
        confidence: result.confidence || 0.8,
        timestamp: Date.now(),
      };

      this.lastRecognitionResult = recognitionResult;
      onTextDetected(recognitionResult);
    } catch (error) {
      console.error('Camera text recognition error:', error);
      if (onError) {
        onError(error);
      }
    }
  }

  static getLastRecognitionResult(): TextRecognitionResult | null {
    return this.lastRecognitionResult;
  }

  static async repeatLastRecognition(): Promise<void> {
    if (this.lastRecognitionResult) {
      await VoiceNavigationService.speak(this.lastRecognitionResult.text);
    }
  }

  static extractRelevantText(
    text: string,
    keywords: string[] = []
  ): string {
    let result = text;

    if (keywords.length > 0) {
      const lines = text.split('\n');
      const relevantLines = lines.filter((line) =>
        keywords.some((keyword) => line.includes(keyword))
      );

      if (relevantLines.length > 0) {
        result = relevantLines.join('。');
      }
    }

    return result.trim();
  }

  static cleanupText(text: string): string {
    return text
      .replace(/\s+/g, ' ')
      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9.,!?，。！？\s]/g, '')
      .trim();
  }

  static async readContinuously(
    onTextDetected: (result: TextRecognitionResult) => void,
    interval: number = 2000
  ): Promise<() => void> {
    let isRunning = true;

    const continuousRead = async () => {
      while (isRunning) {
        try {
          const result = await RNMLKit.textRecognitionFromCamera({
            language: 'zh',
            autoRepeat: false,
          });

          if (result && result.text) {
            const recognitionResult: TextRecognitionResult = {
              text: result.text,
              blocks: result.blocks || [],
              confidence: result.confidence || 0.8,
              timestamp: Date.now(),
            };

            this.lastRecognitionResult = recognitionResult;
            onTextDetected(recognitionResult);
          }

          await new Promise((resolve) => setTimeout(resolve, interval));
        } catch (error) {
          console.error('Continuous read error:', error);
          await new Promise((resolve) => setTimeout(resolve, interval));
        }
      }
    };

    continuousRead();

    return () => {
      isRunning = false;
    };
  }
}
