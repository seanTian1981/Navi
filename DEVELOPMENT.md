# 声景校园 - 开发指南

本文档提供了详细的开发指南和最佳实践，帮助开发者快速上手和有效贡献代码。

## 📚 目录

1. [开发环境设置](#开发环境设置)
2. [项目架构](#项目架构)
3. [开发工作流](#开发工作流)
4. [代码规范](#代码规范)
5. [测试指南](#测试指南)
6. [常见问题](#常见问题)

## 🛠️ 开发环境设置

### 前置条件

- Node.js 14+ 和 npm/yarn
- Android Studio 或 Xcode
- Git

### 初始化步骤

```bash
# 1. 克隆仓库
git clone https://github.com/soundcampus/mobile-app.git
cd mobile-app

# 2. 安装依赖
npm install

# 3. 安装 React Native CLI
npm install -g react-native-cli

# 4. 对于 Android，设置环境变量
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools

# 5. 对于 iOS，安装 Pods
cd ios && pod install && cd ..
```

### 开发工具推荐

- **编辑器**: Visual Studio Code 或 JetBrains IntelliJ IDEA
- **调试**: React Native Debugger
- **格式化**: Prettier
- **代码质量**: ESLint

## 🏗️ 项目架构

### 目录结构说明

```
src/
├── screens/                  # UI 屏幕组件
│   ├── MainMenuScreen       # 主菜单
│   ├── NavigationScreen     # 导航功能
│   ├── OCRScreen           # 文字识别
│   └── SettingsScreen      # 设置页面
├── services/                # 业务逻辑服务
│   ├── DatabaseService     # 数据库 CRUD 操作
│   ├── LocationService     # GPS 和位置服务
│   ├── VoiceNavigationService # 语音导航
│   ├── OCRService         # 文字识别
│   └── PathPlanningService # 路径规划
├── types/                   # TypeScript 类型定义
├── utils/                   # 工具函数
├── hooks/                   # React Hooks
├── App.tsx                  # 应用根组件
└── index.tsx               # 入口文件
```

### 数据流

```
UI Component (Screen)
       ↓
    Service Layer
       ↓
  Database / External APIs
       ↓
    Service Layer
       ↓
    UI Component (Updated)
```

## 🔄 开发工作流

### 创建新特性分支

```bash
# 1. 更新主分支
git checkout main
git pull origin main

# 2. 创建特性分支
git checkout -b feature/your-feature-name

# 3. 提交代码
git add .
git commit -m "feat: description of your feature"

# 4. 推送到远程
git push origin feature/your-feature-name

# 5. 创建 Pull Request
```

### 提交消息规范

遵循 Conventional Commits：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**类型**:
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式（不影响功能）
- `refactor`: 代码重构
- `test`: 添加测试
- `chore`: 构建或依赖更新

**示例**:
```
feat(navigation): add offline map support

Added support for offline campus maps with pre-cached tile data.
Maps are stored locally in SQLite database for quick access.

Closes #123
```

## 📝 代码规范

### TypeScript 风格

```typescript
// ✅ 好的示例
export interface UserLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export class LocationService {
  static async getCurrentLocation(): Promise<UserLocation> {
    try {
      // 实现逻辑
    } catch (error) {
      console.error('Error:', error);
      throw new Error('Failed to get location');
    }
  }
}

// ❌ 不好的示例
export const getLocation = async () => {
  // 缺少类型定义
  const loc = getLocationFromGPS();
  return loc;
};
```

### React 组件最佳实践

```typescript
// ✅ 好的示例
interface NavigationScreenProps {
  navigation: any;
  route?: any;
}

export default function NavigationScreen({ 
  navigation, 
  route 
}: NavigationScreenProps) {
  const [state, setState] = useState<StateType>(initialState);

  useEffect(() => {
    // 清理副作用
    return () => {
      cleanup();
    };
  }, [dependencies]);

  const handleAction = async () => {
    try {
      // 操作
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* JSX */}
    </View>
  );
}

// ❌ 不好的示例
export default function Navigation() {
  // 缺少类型定义
  const [loading, setLoading] = useState();
  // 没有适当处理 useEffect 清理
  useEffect(() => {
    setState(xxx);
  }, []); // 缺少依赖项
}
```

### 命名约定

- **组件**: PascalCase (例：`MainMenuScreen`)
- **函数**: camelCase (例：`handleStartNavigation`)
- **常量**: UPPER_SNAKE_CASE (例：`DEFAULT_ZOOM_LEVEL`)
- **文件**: PascalCase for components, camelCase for utilities (例：`LocationService.ts`)
- **变量**: camelCase (例：`userLocation`)
- **接口/类型**: PascalCase 前缀 I 或后缀 Type (例：`IUserLocation` 或 `UserLocationType`)

### 无障碍标准

所有 UI 元素必须遵循以下标准：

```typescript
// ✅ 好的示例
<TouchableOpacity
  accessible={true}
  accessibilityLabel="开始导航"
  accessibilityHint="点击按钮开始进行校园导航"
  accessibilityRole="button"
  onPress={handleStartNavigation}
>
  <Text>开始导航</Text>
</TouchableOpacity>

// ❌ 不好的示例
<TouchableOpacity onPress={handleStartNavigation}>
  <Text>开始</Text>
</TouchableOpacity>
```

## 🧪 测试指南

### 单元测试

```typescript
// src/services/__tests__/LocationService.test.ts
import { LocationService } from '../LocationService';

describe('LocationService', () => {
  describe('calculateDistance', () => {
    it('should calculate distance correctly', () => {
      const distance = LocationService.calculateDistance(
        39.98, 116.31,
        39.975, 116.309
      );
      expect(distance).toBeGreaterThan(0);
    });
  });
});
```

### 运行测试

```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test -- LocationService.test.ts

# 运行覆盖率报告
npm test -- --coverage
```

### 测试最佳实践

- 为每个服务编写单元测试
- 覆盖主要业务逻辑
- 使用 mock 和 spy 测试异步操作
- 保持测试快速和独立
- 目标覆盖率 >= 80%

## 🐛 常见问题

### Q: 如何调试应用？

A: 
```bash
# 连接 USB 调试器
react-native run-android --variant=debug

# 或使用 React Native Debugger
# 1. 安装：https://github.com/jhen0409/react-native-debugger
# 2. 在应用中按 Cmd+M (iOS) 或 Cmd+D (Android)
# 3. 选择 "Debug JS Remotely"
```

### Q: 如何处理权限？

A: 使用 `PermissionsAndroid` 处理 Android 权限，使用 `react-native-permissions` 处理 iOS 权限。

### Q: 如何与本地数据库交互？

A: 使用 `DatabaseService` 类提供的 API：

```typescript
// 获取所有位置
const locations = await DatabaseService.getAllLocations();

// 按类别获取位置
const classrooms = await DatabaseService.getLocationsByCategory('classroom');

// 保存用户偏好
await DatabaseService.saveUserPreference('voiceSpeed', '0.8');
```

### Q: 如何处理错误？

A:
```typescript
try {
  const result = await someAsyncOperation();
  // 处理结果
} catch (error) {
  console.error('Operation failed:', error);
  // 向用户显示错误
  Alert.alert('错误', '操作失败，请重试');
  // 或使用语音反馈
  await VoiceNavigationService.speak('操作失败');
}
```

### Q: 如何优化应用性能？

A:
1. 使用 React.memo 减少不必要的重新渲染
2. 使用 useMemo 和 useCallback 优化计算和回调
3. 分离数据库查询操作
4. 使用异步操作避免阻塞主线程
5. 合理使用 FlatList 的 keyExtractor 和 renderItem

## 📚 相关资源

- [React Native 官方文档](https://reactnative.dev)
- [TypeScript 文档](https://www.typescriptlang.org)
- [React 官方文档](https://react.dev)
- [无障碍 (A11y) 最佳实践](https://www.w3.org/WAI/)

## 🤝 贡献流程

1. Fork 仓库
2. 创建特性分支
3. 编写代码并通过测试
4. 提交 Pull Request
5. 等待代码审查
6. 修复建议的问题
7. 合并到主分支

感谢您对声景校园的贡献！
