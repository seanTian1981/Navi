import Tts from 'react-native-tts';
import { Platform } from 'react-native';

export class VoiceNavigationService {
  private static isInitialized = false;
  private static isSpeaking = false;

  static async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      await Tts.setDefaultLanguage('zh_CN');
      await Tts.setDefaultRate(0.8);
      await Tts.setDefaultPitch(1.0);

      Tts.addEventListener('tts-start', this.onSpeakStart);
      Tts.addEventListener('tts-finish', this.onSpeakFinish);
      Tts.addEventListener('tts-cancel', this.onSpeakCancel);
      Tts.addEventListener('tts-error', this.onSpeakError);

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize TTS:', error);
    }
  }

  private static onSpeakStart = () => {
    this.isSpeaking = true;
  };

  private static onSpeakFinish = () => {
    this.isSpeaking = false;
  };

  private static onSpeakCancel = () => {
    this.isSpeaking = false;
  };

  private static onSpeakError = (error: any) => {
    console.error('TTS Error:', error);
    this.isSpeaking = false;
  };

  static async speak(text: string): Promise<void> {
    try {
      await this.initialize();

      if (this.isSpeaking) {
        await Tts.stop();
      }

      await Tts.speak(text);
    } catch (error) {
      console.error('Failed to speak:', error);
    }
  }

  static async stop(): Promise<void> {
    try {
      await Tts.stop();
      this.isSpeaking = false;
    } catch (error) {
      console.error('Failed to stop TTS:', error);
    }
  }

  static async announceNavigation(
    distance: number,
    direction: string,
    destination: string
  ): Promise<void> {
    let message = '';

    if (distance < 20) {
      message = `${destination}已到达`;
    } else if (distance < 50) {
      message = `即将${direction}到达${destination}`;
    } else if (distance < 100) {
      message = `距离${destination}约${Math.round(distance)}米，请${direction}`;
    } else {
      message = `距离${destination}约${Math.round(distance / 100) * 100}米，请${direction}`;
    }

    await this.speak(message);
  }

  static async announceDirection(direction: string, distance?: number): Promise<void> {
    let message = direction;

    if (distance) {
      if (distance < 50) {
        message = `${direction}，距离约${Math.round(distance)}米`;
      } else {
        message = `${direction}，距离约${Math.round(distance / 50) * 50}米`;
      }
    }

    await this.speak(message);
  }

  static async announceInstructions(instructions: string): Promise<void> {
    await this.speak(instructions);
  }

  static getDirectionName(bearing: number): string {
    if (bearing >= 337.5 || bearing < 22.5) {
      return '正北';
    } else if (bearing >= 22.5 && bearing < 67.5) {
      return '东北';
    } else if (bearing >= 67.5 && bearing < 112.5) {
      return '正东';
    } else if (bearing >= 112.5 && bearing < 157.5) {
      return '东南';
    } else if (bearing >= 157.5 && bearing < 202.5) {
      return '正南';
    } else if (bearing >= 202.5 && bearing < 247.5) {
      return '西南';
    } else if (bearing >= 247.5 && bearing < 292.5) {
      return '正西';
    } else {
      return '西北';
    }
  }

  static getTurnDirection(
    currentBearing: number,
    targetBearing: number
  ): string {
    let diff = targetBearing - currentBearing;

    if (diff > 180) {
      diff -= 360;
    } else if (diff < -180) {
      diff += 360;
    }

    if (Math.abs(diff) < 10) {
      return '直行';
    } else if (diff > 0 && diff <= 90) {
      return '右转';
    } else if (diff > 90) {
      return '右转（大角度）';
    } else if (diff < 0 && diff >= -90) {
      return '左转';
    } else {
      return '左转（大角度）';
    }
  }

  static isSpeakingNow(): boolean {
    return this.isSpeaking;
  }
}
