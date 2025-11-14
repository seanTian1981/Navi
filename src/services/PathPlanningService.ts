import { LocationService, Location } from './LocationService';
import { DatabaseService } from './DatabaseService';

export interface NavigationInstruction {
  sequence: number;
  type: 'turn' | 'straight' | 'arrive' | 'location_point';
  direction?: string;
  distance: number;
  targetLocation?: string;
  coordinate?: { latitude: number; longitude: number };
}

export interface NavigationPath {
  startLocation: { id: string; name: string; latitude: number; longitude: number };
  endLocation: { id: string; name: string; latitude: number; longitude: number };
  totalDistance: number;
  estimatedTime: number;
  instructions: NavigationInstruction[];
  waypoints: Array<{ latitude: number; longitude: number }>;
}

export class PathPlanningService {
  static async planPath(
    startLocationId: string,
    endLocationId: string
  ): Promise<NavigationPath | null> {
    try {
      const startLocation = await DatabaseService.getLocationById(startLocationId);
      const endLocation = await DatabaseService.getLocationById(endLocationId);

      if (!startLocation || !endLocation) {
        return null;
      }

      const distance = LocationService.calculateDistance(
        startLocation.latitude,
        startLocation.longitude,
        endLocation.latitude,
        endLocation.longitude
      );

      const estimatedTime = Math.round(distance / 1.4);

      const instructions = this.generateInstructions(
        startLocation.latitude,
        startLocation.longitude,
        endLocation.latitude,
        endLocation.longitude,
        endLocation.name
      );

      const waypoints = this.generateWaypoints(
        startLocation.latitude,
        startLocation.longitude,
        endLocation.latitude,
        endLocation.longitude
      );

      const path: NavigationPath = {
        startLocation: {
          id: startLocation.id,
          name: startLocation.name,
          latitude: startLocation.latitude,
          longitude: startLocation.longitude,
        },
        endLocation: {
          id: endLocation.id,
          name: endLocation.name,
          latitude: endLocation.latitude,
          longitude: endLocation.longitude,
        },
        totalDistance: distance,
        estimatedTime: estimatedTime,
        instructions: instructions,
        waypoints: waypoints,
      };

      return path;
    } catch (error) {
      console.error('Path planning error:', error);
      return null;
    }
  }

  private static generateInstructions(
    startLat: number,
    startLon: number,
    endLat: number,
    endLon: number,
    endLocationName: string
  ): NavigationInstruction[] {
    const instructions: NavigationInstruction[] = [];

    const bearing = LocationService.calculateBearing(
      startLat,
      startLon,
      endLat,
      endLon
    );
    const direction = this.getDirectionName(bearing);
    const distance = LocationService.calculateDistance(
      startLat,
      startLon,
      endLat,
      endLon
    );

    instructions.push({
      sequence: 1,
      type: 'straight',
      direction: direction,
      distance: distance,
      targetLocation: endLocationName,
    });

    const midDistance = distance / 2;
    instructions.push({
      sequence: 2,
      type: 'location_point',
      distance: midDistance,
      targetLocation: `${endLocationName}（中点）`,
      coordinate: {
        latitude: startLat + (endLat - startLat) / 2,
        longitude: startLon + (endLon - startLon) / 2,
      },
    });

    instructions.push({
      sequence: 3,
      type: 'arrive',
      distance: 0,
      targetLocation: endLocationName,
      coordinate: {
        latitude: endLat,
        longitude: endLon,
      },
    });

    return instructions;
  }

  private static generateWaypoints(
    startLat: number,
    startLon: number,
    endLat: number,
    endLon: number,
    steps: number = 5
  ): Array<{ latitude: number; longitude: number }> {
    const waypoints: Array<{ latitude: number; longitude: number }> = [];

    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      waypoints.push({
        latitude: startLat + (endLat - startLat) * ratio,
        longitude: startLon + (endLon - startLon) * ratio,
      });
    }

    return waypoints;
  }

  private static getDirectionName(bearing: number): string {
    if (bearing >= 337.5 || bearing < 22.5) {
      return '正北方向';
    } else if (bearing >= 22.5 && bearing < 67.5) {
      return '东北方向';
    } else if (bearing >= 67.5 && bearing < 112.5) {
      return '正东方向';
    } else if (bearing >= 112.5 && bearing < 157.5) {
      return '东南方向';
    } else if (bearing >= 157.5 && bearing < 202.5) {
      return '正南方向';
    } else if (bearing >= 202.5 && bearing < 247.5) {
      return '西南方向';
    } else if (bearing >= 247.5 && bearing < 292.5) {
      return '正西方向';
    } else {
      return '西北方向';
    }
  }

  static async updateNavigationProgress(
    currentLocation: Location,
    instruction: NavigationInstruction,
    targetCoordinate: { latitude: number; longitude: number }
  ): Promise<{
    distanceToNextInstruction: number;
    direction: string;
    isApproaching: boolean;
  }> {
    const distance = LocationService.calculateDistance(
      currentLocation.latitude,
      currentLocation.longitude,
      targetCoordinate.latitude,
      targetCoordinate.longitude
    );

    const bearing = LocationService.calculateBearing(
      currentLocation.latitude,
      currentLocation.longitude,
      targetCoordinate.latitude,
      targetCoordinate.longitude
    );

    const direction = this.getDirectionName(bearing);
    const isApproaching = distance < 50;

    return {
      distanceToNextInstruction: distance,
      direction: direction,
      isApproaching: isApproaching,
    };
  }
}
