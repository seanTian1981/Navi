import { VoiceNavigationService } from '../VoiceNavigationService';

describe('VoiceNavigationService', () => {
  describe('getDirectionName', () => {
    it('should return 正北 for north bearing', () => {
      const direction = VoiceNavigationService.getDirectionName(0);
      expect(direction).toBe('正北');
    });

    it('should return 正东 for east bearing', () => {
      const direction = VoiceNavigationService.getDirectionName(90);
      expect(direction).toBe('正东');
    });

    it('should return 正南 for south bearing', () => {
      const direction = VoiceNavigationService.getDirectionName(180);
      expect(direction).toBe('正南');
    });

    it('should return 正西 for west bearing', () => {
      const direction = VoiceNavigationService.getDirectionName(270);
      expect(direction).toBe('正西');
    });

    it('should return 东北 for northeast bearing', () => {
      const direction = VoiceNavigationService.getDirectionName(45);
      expect(direction).toBe('东北');
    });
  });

  describe('getTurnDirection', () => {
    it('should return 直行 for same direction', () => {
      const direction = VoiceNavigationService.getTurnDirection(90, 90);
      expect(direction).toBe('直行');
    });

    it('should return 右转 for right turn', () => {
      const direction = VoiceNavigationService.getTurnDirection(90, 180);
      expect(direction).toBe('右转');
    });

    it('should return 左转 for left turn', () => {
      const direction = VoiceNavigationService.getTurnDirection(90, 0);
      expect(direction).toBe('左转');
    });

    it('should handle angle wrapping', () => {
      const direction = VoiceNavigationService.getTurnDirection(350, 10);
      expect(direction).toBe('直行');
    });
  });
});
