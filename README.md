# 声景校园 (Sound Campus)

一款专为盲人大学生设计的无障碍手机应用，提供校园导航和文字识别功能。

## 📱 应用特点

### 核心功能

1. **离线校园导航**
   - 预存校园主要建筑位置信息
   - 语音引导的路径规划和步行导航
   - 关键地点标记（教学楼、宿舍、食堂、图书馆、实验室等）
   - 实时位置跟踪和导航提示

2. **文字识别朗读系统**
   - 实时摄像头文字识别 (OCR)
   - 自动语音朗读识别到的文字
   - 支持教室门牌、公告栏、书本等文字识别
   - 连续识别模式

3. **无障碍交互界面**
   - 完全适配屏幕阅读器的 UI 设计
   - 大按钮、高对比度配色
   - 手势控制和语音命令支持
   - 完整的 ARIA 标签和无障碍提示

### 技术特性

- 🗺️ 离线地图支持，无需网络连接
- 🔊 完整的语音导航和文字朗读
- 💾 本地 SQLite 数据库存储
- 📍 GPS 和陀螺仪集成
- 🎯 智能路径规划算法
- 🔐 隐私保护（所有数据本地处理）

## 🛠️ 技术栈

- **框架**: React Native
- **语言**: TypeScript
- **数据库**: SQLite
- **地理定位**: React Native Geolocation Service
- **文字识别**: React Native ML Kit (Google ML Kit)
- **语音合成**: React Native TTS
- **语音识别**: React Native Voice

## 📋 项目结构

```
sound-campus/
├── src/
│   ├── screens/
│   │   ├── MainMenuScreen.tsx         # 主菜单屏幕
│   │   ├── NavigationScreen.tsx       # 导航屏幕
│   │   ├── OCRScreen.tsx             # 文字识别屏幕
│   │   └── SettingsScreen.tsx        # 设置屏幕
│   ├── services/
│   │   ├── DatabaseService.ts        # 数据库管理
│   │   ├── LocationService.ts        # 位置定位服务
│   │   ├── VoiceNavigationService.ts # 语音导航服务
│   │   ├── OCRService.ts            # 文字识别服务
│   │   └── PathPlanningService.ts   # 路径规划服务
│   ├── index.tsx                     # 应用入口
│   └── App.tsx                       # 主应用组件
├── app.json                          # 应用配置
├── package.json                      # 依赖管理
├── tsconfig.json                     # TypeScript 配置
├── .eslintrc.json                   # ESLint 配置
├── .prettierrc.json                 # Prettier 配置
└── README.md                        # 本文件
```

## 🚀 快速开始

### 系统要求

- Node.js 14+ 
- React Native CLI
- Android SDK 或 Xcode (iOS)

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 开发运行

**Android:**
```bash
npm run android
# 或
react-native run-android
```

**iOS:**
```bash
npm run ios
# 或
react-native run-ios
```

### 生产构建

**Android:**
```bash
cd android
./gradlew assembleRelease
```

**iOS:**
```bash
cd ios
xcodebuild -workspace SoundCampus.xcworkspace -scheme SoundCampus -configuration Release
```

## 🎯 功能使用指南

### 校园导航

1. 从主菜单点击"校园导航"
2. 从列表中选择起点（通常是当前位置）
3. 从列表中选择目的地
4. 点击"开始导航"
5. 系统将通过语音提示引导您行走

### 文字识别

1. 从主菜单点击"文字识别"
2. 点击"启动摄像头"
3. 将手机摄像头对准文字
4. 拍照或等待自动识别
5. 系统将朗读识别到的文字内容

### 应用设置

1. 从主菜单点击"应用设置"
2. 调整语音速度、音量、声调
3. 启用/禁用触觉反馈和声音效果
4. 保存设置

## 📊 数据库结构

### campus_locations (校园位置表)
```sql
CREATE TABLE campus_locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  category TEXT NOT NULL,
  description TEXT
);
```

### navigation_routes (导航路线表)
```sql
CREATE TABLE navigation_routes (
  id TEXT PRIMARY KEY,
  start_location_id TEXT NOT NULL,
  end_location_id TEXT NOT NULL,
  waypoints TEXT NOT NULL,
  distance REAL NOT NULL,
  estimated_time INTEGER NOT NULL
);
```

### user_preferences (用户偏好表)
```sql
CREATE TABLE user_preferences (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

### user_routes_history (历史路线表)
```sql
CREATE TABLE user_routes_history (
  id TEXT PRIMARY KEY,
  start_location_id TEXT NOT NULL,
  end_location_id TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  duration INTEGER
);
```

## 🔐 权限要求

### Android
- `android.permission.CAMERA` - 用于文字识别
- `android.permission.ACCESS_FINE_LOCATION` - 用于 GPS 定位
- `android.permission.WRITE_EXTERNAL_STORAGE` - 用于文件存储
- `android.permission.RECORD_AUDIO` - 用于语音识别

### iOS
- `NSCameraUsageDescription` - 摄像头权限
- `NSLocationWhenInUseUsageDescription` - 位置权限
- `NSMicrophoneUsageDescription` - 麦克风权限

## 🎨 UI/UX 设计原则

- **高对比度**: 黑色背景、白色文字，便于盲人用户使用
- **大按钮**: 所有交互元素足够大，便于点击
- **无障碍优化**: 完全支持屏幕阅读器
- **语音反馈**: 所有操作都有相应的语音提示
- **清晰标签**: 所有 UI 元素都有清晰的无障碍标签

## 📝 开发指南

### 添加新的校园位置

编辑 `src/services/DatabaseService.ts` 中的 `loadInitialData` 方法：

```typescript
{
  id: 'new_location',
  name: '新地点名称',
  latitude: 39.975,
  longitude: 116.309,
  category: 'classroom',
  description: '地点描述',
}
```

### 添加新的语音提示

使用 `VoiceNavigationService` 的 `speak` 方法：

```typescript
await VoiceNavigationService.speak('要朗读的文本');
```

### 测试无障碍功能

- Android: 设置 > 无障碍 > TalkBack（屏幕阅读器）
- iOS: 设置 > 无障碍 > VoiceOver

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

## 📞 联系我们

- 提交 Issue: 使用 GitHub Issues
- 讨论特性: 使用 GitHub Discussions
- 报告安全漏洞: 发送邮件至 security@soundcampus.dev

## 🙏 鸣谢

感谢所有为这个项目做出贡献的人，以及所有使用这个应用的盲人大学生用户提供的宝贵反馈。

---

**声景校园** - 为盲人大学生提供无障碍校园导航和文字识别服务 🎓👨‍🎓👩‍🎓
