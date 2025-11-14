import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  FlatList,
  AccessibilityInfo,
} from 'react-native';
import { DatabaseService } from '../services/DatabaseService';
import { LocationService, Location } from '../services/LocationService';
import { VoiceNavigationService } from '../services/VoiceNavigationService';
import { PathPlanningService, NavigationPath, NavigationInstruction } from '../services/PathPlanningService';

interface NavigationScreenProps {
  navigation: any;
}

interface CampusLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
  description: string;
}

export default function NavigationScreen({ navigation }: NavigationScreenProps) {
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [selectedStart, setSelectedStart] = useState<CampusLocation | null>(null);
  const [selectedEnd, setSelectedEnd] = useState<CampusLocation | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [currentPath, setCurrentPath] = useState<NavigationPath | null>(null);
  const [currentInstruction, setCurrentInstruction] = useState<NavigationInstruction | null>(null);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [distance, setDistance] = useState<number>(0);

  useEffect(() => {
    loadLocations();
    return () => {
      LocationService.stopLocationTracking();
    };
  }, []);

  useEffect(() => {
    if (isNavigating && currentPath) {
      startNavigation();
    }

    return () => {
      LocationService.stopLocationTracking();
    };
  }, [isNavigating, currentPath]);

  const loadLocations = async () => {
    try {
      const allLocations = await DatabaseService.getAllLocations();
      setLocations(allLocations);
    } catch (error) {
      console.error('Failed to load locations:', error);
      Alert.alert('错误', '无法加载校园位置信息');
    }
  };

  const handleSelectStart = (location: CampusLocation) => {
    setSelectedStart(location);
    VoiceNavigationService.speak(`已选择起点：${location.name}`);
  };

  const handleSelectEnd = (location: CampusLocation) => {
    setSelectedEnd(location);
    VoiceNavigationService.speak(`已选择终点：${location.name}`);
  };

  const handleStartNavigation = async () => {
    if (!selectedStart || !selectedEnd) {
      Alert.alert('提示', '请选择起点和终点');
      VoiceNavigationService.speak('请选择起点和终点');
      return;
    }

    try {
      const path = await PathPlanningService.planPath(selectedStart.id, selectedEnd.id);

      if (!path) {
        Alert.alert('错误', '无法规划路线');
        VoiceNavigationService.speak('无法规划路线');
        return;
      }

      setCurrentPath(path);

      const message = `正在为您规划从${path.startLocation.name}到${path.endLocation.name}的路线。总距离约${Math.round(path.totalDistance)}米，预计${Math.round(path.estimatedTime / 60)}分钟。`;

      await VoiceNavigationService.speak(message);

      setIsNavigating(true);
    } catch (error) {
      console.error('Navigation start error:', error);
      Alert.alert('错误', '启动导航时出错');
    }
  };

  const startNavigation = async () => {
    if (!currentPath) {
      return;
    }

    try {
      const hasPermission = await LocationService.requestLocationPermission();

      if (!hasPermission) {
        Alert.alert('权限提示', '需要位置权限才能进行导航');
        setIsNavigating(false);
        return;
      }

      LocationService.startLocationTracking(
        async (location) => {
          setCurrentLocation(location);

          if (currentPath && currentPath.endLocation) {
            const dist = LocationService.calculateDistance(
              location.latitude,
              location.longitude,
              currentPath.endLocation.latitude,
              currentPath.endLocation.longitude
            );

            setDistance(dist);

            if (currentPath.instructions && currentPath.instructions.length > 0) {
              const nextInstruction = currentPath.instructions[0];
              setCurrentInstruction(nextInstruction);

              if (dist < 50) {
                await VoiceNavigationService.announceNavigation(
                  dist,
                  '直行',
                  currentPath.endLocation.name
                );
              }
            }
          }
        },
        (error) => {
          console.error('Location tracking error:', error);
        }
      );

      await VoiceNavigationService.speak('导航已启动，请根据语音指引行走');
    } catch (error) {
      console.error('Navigation error:', error);
      Alert.alert('错误', '启动导航时出错');
      setIsNavigating(false);
    }
  };

  const handleStopNavigation = async () => {
    setIsNavigating(false);
    LocationService.stopLocationTracking();
    setCurrentPath(null);
    setCurrentInstruction(null);
    setSelectedStart(null);
    setSelectedEnd(null);
    setDistance(0);
    setCurrentLocation(null);

    await VoiceNavigationService.speak('导航已停止');
  };

  const handleResetSelection = async () => {
    setSelectedStart(null);
    setSelectedEnd(null);
    await VoiceNavigationService.speak('选择已重置');
  };

  const LocationItem = ({ item }: { item: CampusLocation }) => {
    const isStart = selectedStart?.id === item.id;
    const isEnd = selectedEnd?.id === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.locationItem,
          isStart && styles.locationItemSelected,
          isEnd && styles.locationItemSelectedEnd,
        ]}
        onPress={() => {
          if (isStart) {
            handleSelectStart(item);
          } else {
            handleSelectEnd(item);
          }
        }}
        accessible={true}
        accessibilityLabel={item.name}
        accessibilityHint={`${item.description}。${isStart ? '已选为起点' : isEnd ? '已选为终点' : '点击选择'}`}
        accessibilityRole="button"
      >
        <Text style={styles.locationName}>{item.name}</Text>
        <Text style={styles.locationCategory}>{item.category}</Text>
        <Text style={styles.locationDescription}>{item.description}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.contentContainer}>
        {!isNavigating ? (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>选择起点</Text>
              {selectedStart ? (
                <View style={styles.selectedItem}>
                  <Text style={styles.selectedItemText}>
                    ✓ {selectedStart.name}
                  </Text>
                </View>
              ) : (
                <Text style={styles.placeholderText}>请从下方列表选择起点</Text>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>选择终点</Text>
              {selectedEnd ? (
                <View style={styles.selectedItem}>
                  <Text style={styles.selectedItemText}>
                    ✓ {selectedEnd.name}
                  </Text>
                </View>
              ) : (
                <Text style={styles.placeholderText}>请从下方列表选择终点</Text>
              )}
            </View>

            <View style={styles.locationsContainer}>
              <Text style={styles.sectionTitle}>校园位置列表</Text>
              <FlatList
                data={locations}
                renderItem={LocationItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleStartNavigation}
              accessible={true}
              accessibilityLabel="开始导航"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>🚀 开始导航</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleResetSelection}
              accessible={true}
              accessibilityLabel="重置选择"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>🔄 重置选择</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.navigationActive}>
              <Text style={styles.navigationTitle}>导航进行中</Text>

              {currentPath && (
                <>
                  <View style={styles.navigationInfo}>
                    <Text style={styles.infoLabel}>起点：</Text>
                    <Text style={styles.infoValue}>
                      {currentPath.startLocation.name}
                    </Text>
                  </View>

                  <View style={styles.navigationInfo}>
                    <Text style={styles.infoLabel}>终点：</Text>
                    <Text style={styles.infoValue}>
                      {currentPath.endLocation.name}
                    </Text>
                  </View>

                  <View style={styles.navigationInfo}>
                    <Text style={styles.infoLabel}>总距离：</Text>
                    <Text style={styles.infoValue}>
                      {Math.round(currentPath.totalDistance)}米
                    </Text>
                  </View>

                  <View style={styles.navigationInfo}>
                    <Text style={styles.infoLabel}>预计时间：</Text>
                    <Text style={styles.infoValue}>
                      {Math.round(currentPath.estimatedTime / 60)}分钟
                    </Text>
                  </View>
                </>
              )}

              {distance > 0 && (
                <View style={styles.distanceDisplay}>
                  <Text style={styles.distanceText}>
                    距离终点：{Math.round(distance)}米
                  </Text>
                </View>
              )}

              {currentInstruction && (
                <View style={styles.instructionContainer}>
                  <Text style={styles.instructionType}>
                    {currentInstruction.type === 'turn'
                      ? '转向'
                      : currentInstruction.type === 'straight'
                        ? '直行'
                        : currentInstruction.type === 'arrive'
                          ? '到达'
                          : '位置点'}
                  </Text>
                  <Text style={styles.instructionDetail}>
                    {currentInstruction.direction || currentInstruction.targetLocation}
                  </Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.dangerButton}
              onPress={handleStopNavigation}
              accessible={true}
              accessibilityLabel="停止导航"
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>⛔ 停止导航</Text>
            </TouchableOpacity>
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  selectedItem: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 12,
  },
  selectedItemText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
  },
  placeholderText: {
    color: '#AAAAAA',
    fontSize: 13,
    fontStyle: 'italic',
  },
  locationsContainer: {
    marginBottom: 20,
  },
  locationItem: {
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#666666',
  },
  locationItemSelected: {
    borderLeftColor: '#4CAF50',
    backgroundColor: '#2A3A2A',
  },
  locationItemSelectedEnd: {
    borderLeftColor: '#2196F3',
    backgroundColor: '#2A3A3A',
  },
  locationName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  locationCategory: {
    fontSize: 12,
    color: '#AAAAAA',
    marginBottom: 4,
  },
  locationDescription: {
    fontSize: 12,
    color: '#888888',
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
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
  },
  navigationActive: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  navigationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFC107',
    marginBottom: 16,
  },
  navigationInfo: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  infoLabel: {
    fontSize: 13,
    color: '#AAAAAA',
    fontWeight: 'bold',
    marginRight: 8,
  },
  infoValue: {
    fontSize: 13,
    color: '#FFFFFF',
    flex: 1,
  },
  distanceDisplay: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  distanceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
  },
  instructionContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  instructionType: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  instructionDetail: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  dangerButton: {
    backgroundColor: '#F44336',
    borderRadius: 10,
    padding: 16,
  },
});
