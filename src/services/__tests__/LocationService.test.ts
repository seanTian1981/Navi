import { LocationService } from '../LocationService';

describe('LocationService', () => {
  describe('calculateDistance', () => {
    it('should calculate distance between two coordinates correctly', () => {
      // 两个北京校园内的坐标
      const lat1 = 39.98;
      const lon1 = 116.31;
      const lat2 = 39.975;
      const lon2 = 116.309;

      const distance = LocationService.calculateDistance(lat1, lon1, lat2, lon2);

      // 预期距离约为 600-700 米
      expect(distance).toBeGreaterThan(500);
      expect(distance).toBeLessThan(1000);
    });

    it('should return 0 for same coordinates', () => {
      const lat = 39.98;
      const lon = 116.31;

      const distance = LocationService.calculateDistance(lat, lon, lat, lon);

      expect(distance).toBe(0);
    });
  });

  describe('calculateBearing', () => {
    it('should calculate bearing between two coordinates', () => {
      const lat1 = 39.98;
      const lon1 = 116.31;
      const lat2 = 39.975;
      const lon2 = 116.309;

      const bearing = LocationService.calculateBearing(lat1, lon1, lat2, lon2);

      // 方向应该在 0-360 之间
      expect(bearing).toBeGreaterThanOrEqual(0);
      expect(bearing).toBeLessThanOrEqual(360);
    });

    it('should return 0 degrees for north direction', () => {
      const lat1 = 39.98;
      const lon1 = 116.31;
      const lat2 = 39.99;
      const lon2 = 116.31;

      const bearing = LocationService.calculateBearing(lat1, lon1, lat2, lon2);

      // 应该是北方向
      expect(bearing).toBeLessThan(45);
    });
  });
});
