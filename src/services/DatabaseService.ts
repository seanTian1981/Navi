import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

interface CampusLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
  description: string;
}

interface NavigationRoute {
  id: string;
  startLocationId: string;
  endLocationId: string;
  waypoints: Array<{ latitude: number; longitude: number }>;
  distance: number;
  estimatedTime: number;
}

interface UserPreference {
  key: string;
  value: string;
}

export class DatabaseService {
  private static instance: SQLite.Database;

  static async initialize(): Promise<void> {
    try {
      this.instance = await SQLite.openDatabase({
        name: 'SoundCampus.db',
        location: 'default',
      });

      await this.createTables();
      await this.loadInitialData();
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  private static async createTables(): Promise<void> {
    const tables = [
      `CREATE TABLE IF NOT EXISTS campus_locations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT
      );`,

      `CREATE TABLE IF NOT EXISTS navigation_routes (
        id TEXT PRIMARY KEY,
        start_location_id TEXT NOT NULL,
        end_location_id TEXT NOT NULL,
        waypoints TEXT NOT NULL,
        distance REAL NOT NULL,
        estimated_time INTEGER NOT NULL,
        FOREIGN KEY (start_location_id) REFERENCES campus_locations(id),
        FOREIGN KEY (end_location_id) REFERENCES campus_locations(id)
      );`,

      `CREATE TABLE IF NOT EXISTS user_preferences (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );`,

      `CREATE TABLE IF NOT EXISTS user_routes_history (
        id TEXT PRIMARY KEY,
        start_location_id TEXT NOT NULL,
        end_location_id TEXT NOT NULL,
        timestamp INTEGER NOT NULL,
        duration INTEGER,
        FOREIGN KEY (start_location_id) REFERENCES campus_locations(id),
        FOREIGN KEY (end_location_id) REFERENCES campus_locations(id)
      );`,
    ];

    for (const table of tables) {
      await this.instance.executeSql(table);
    }
  }

  private static async loadInitialData(): Promise<void> {
    const count = await this.instance.executeSql(
      'SELECT COUNT(*) as count FROM campus_locations'
    );

    if (count[0].rows.length > 0 && count[0].rows.item(0).count > 0) {
      return;
    }

    const locations: CampusLocation[] = [
      {
        id: 'lib',
        name: '图书馆',
        latitude: 39.98,
        longitude: 116.31,
        category: 'library',
        description: '校园中心图书馆',
      },
      {
        id: 'teach_a',
        name: 'A教学楼',
        latitude: 39.975,
        longitude: 116.309,
        category: 'classroom',
        description: '主校区教学楼A',
      },
      {
        id: 'teach_b',
        name: 'B教学楼',
        latitude: 39.982,
        longitude: 116.312,
        category: 'classroom',
        description: '主校区教学楼B',
      },
      {
        id: 'dorm_n',
        name: '北宿舍',
        latitude: 39.988,
        longitude: 116.315,
        category: 'dormitory',
        description: '学生北宿舍区',
      },
      {
        id: 'dorm_s',
        name: '南宿舍',
        latitude: 39.97,
        longitude: 116.305,
        category: 'dormitory',
        description: '学生南宿舍区',
      },
      {
        id: 'canteen',
        name: '食堂',
        latitude: 39.985,
        longitude: 116.31,
        category: 'cafeteria',
        description: '学生食堂',
      },
      {
        id: 'lab_cs',
        name: '计算机实验室',
        latitude: 39.977,
        longitude: 116.311,
        category: 'laboratory',
        description: '计算机科学实验室',
      },
      {
        id: 'gate_main',
        name: '南大门',
        latitude: 39.97,
        longitude: 116.305,
        category: 'gate',
        description: '校园主入口',
      },
    ];

    for (const location of locations) {
      await this.instance.executeSql(
        `INSERT INTO campus_locations (id, name, latitude, longitude, category, description)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [location.id, location.name, location.latitude, location.longitude, location.category, location.description]
      );
    }
  }

  static async getAllLocations(): Promise<CampusLocation[]> {
    const result = await this.instance.executeSql(
      'SELECT * FROM campus_locations'
    );

    const locations: CampusLocation[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      locations.push(result[0].rows.item(i));
    }
    return locations;
  }

  static async getLocationById(id: string): Promise<CampusLocation | null> {
    const result = await this.instance.executeSql(
      'SELECT * FROM campus_locations WHERE id = ?',
      [id]
    );

    if (result[0].rows.length > 0) {
      return result[0].rows.item(0);
    }
    return null;
  }

  static async getLocationsByCategory(category: string): Promise<CampusLocation[]> {
    const result = await this.instance.executeSql(
      'SELECT * FROM campus_locations WHERE category = ?',
      [category]
    );

    const locations: CampusLocation[] = [];
    for (let i = 0; i < result[0].rows.length; i++) {
      locations.push(result[0].rows.item(i));
    }
    return locations;
  }

  static async saveUserPreference(key: string, value: string): Promise<void> {
    await this.instance.executeSql(
      `INSERT OR REPLACE INTO user_preferences (key, value) VALUES (?, ?)`,
      [key, value]
    );
  }

  static async getUserPreference(key: string): Promise<string | null> {
    const result = await this.instance.executeSql(
      'SELECT * FROM user_preferences WHERE key = ?',
      [key]
    );

    if (result[0].rows.length > 0) {
      return result[0].rows.item(0).value;
    }
    return null;
  }

  static async saveRouteToHistory(
    startLocationId: string,
    endLocationId: string,
    duration?: number
  ): Promise<void> {
    const id = `${startLocationId}_${endLocationId}_${Date.now()}`;
    await this.instance.executeSql(
      `INSERT INTO user_routes_history (id, start_location_id, end_location_id, timestamp, duration)
       VALUES (?, ?, ?, ?, ?)`,
      [id, startLocationId, endLocationId, Date.now(), duration || 0]
    );
  }

  static async close(): Promise<void> {
    if (this.instance) {
      await this.instance.close();
    }
  }
}
