# 声景校园 - 快速开始指南

## 📱 5分钟快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 开发模式运行

**Android:**
```bash
npm run android
```

**iOS:**
```bash
npm run ios
```

### 3. 访问应用
应用启动后会显示主菜单，有三个选项：
- 📍 校园导航
- 📖 文字识别
- ⚙️ 应用设置

---

## 🎯 核心功能快速了解

### 校园导航 (Navigation)
1. 选择起点（通常是当前位置）
2. 选择目的地
3. 点击"开始导航"
4. 跟随语音提示行走

**数据源**: 8个预定义校园位置
- 图书馆、教室A/B、北/南宿舍、食堂、计算机实验室、南大门

### 文字识别 (OCR)
1. 点击"启动摄像头"
2. 对准要识别的文字
3. 拍照或等待自动识别
4. 系统自动朗读识别的文字

### 应用设置 (Settings)
- 调整语音速度（0.5倍 - 2倍）
- 调整音量（20% - 100%）
- 调整声调（50% - 200%）
- 切换触觉反馈、声音效果、无障碍模式

---

## 🗂️ 项目结构速览

```
src/
├── screens/          # UI界面组件 (4个主要屏幕)
├── services/         # 业务逻辑 (5个核心服务)
├── App.tsx          # 应用根组件
└── index.tsx        # 入口文件

android/            # Android配置
ios/                # iOS配置
```

### 5个核心服务

| 服务 | 功能 |
|-----|------|
| DatabaseService | SQLite数据库，管理位置、路线、用户偏好 |
| LocationService | GPS定位，距离计算，方向识别 |
| VoiceNavigationService | 文字转语音导航提示 |
| OCRService | 相机文字识别 |
| PathPlanningService | 路线规划和导航指令 |

---

## 🔧 常用命令

```bash
# 检查代码风格
npm run lint

# 自动修复代码格式
npm run format

# 运行测试
npm test

# 生成测试覆盖率
npm test -- --coverage
```

---

## 📱 默认校园位置

| 位置 ID | 位置名称 | 类别 | 坐标 |
|--------|--------|------|------|
| lib | 图书馆 | library | 39.98, 116.31 |
| teach_a | A教学楼 | classroom | 39.975, 116.309 |
| teach_b | B教学楼 | classroom | 39.982, 116.312 |
| dorm_n | 北宿舍 | dormitory | 39.988, 116.315 |
| dorm_s | 南宿舍 | dormitory | 39.97, 116.305 |
| canteen | 食堂 | cafeteria | 39.985, 116.31 |
| lab_cs | 计算机实验室 | laboratory | 39.977, 116.311 |
| gate_main | 南大门 | gate | 39.97, 116.305 |

---

## 🛠️ 开发技巧

### 添加新的校园位置
编辑 `src/services/DatabaseService.ts`，在 `loadInitialData()` 方法中添加新的位置对象。

### 测试语音导航
```typescript
import { VoiceNavigationService } from './services/VoiceNavigationService';

await VoiceNavigationService.speak('你好，这是一个测试');
```

### 获取当前位置
```typescript
import { LocationService } from './services/LocationService';

const location = await LocationService.getCurrentLocation();
console.log(location.latitude, location.longitude);
```

### 计算两点间距离
```typescript
const distance = LocationService.calculateDistance(
  39.98, 116.31,    // 点1
  39.975, 116.309   // 点2
);
```

---

## 🐛 故障排除

### Q: 应用启动缓慢
**A**: 第一次启动会初始化SQLite数据库。如果持续缓慢，请检查设备存储空间。

### Q: 语音不工作
**A**: 检查设备是否启用了TTS引擎。在手机设置中检查Text-to-Speech选项。

### Q: 无法获取位置
**A**: 确保：
- 已授予位置权限
- GPS已启用
- 在室外或有GPS信号的地方

### Q: 文字识别不工作
**A**: 确保：
- 已授予摄像头权限
- 光线充足
- 文字清晰可见

---

## 📚 进阶资源

- [完整开发指南](DEVELOPMENT.md)
- [贡献指南](CONTRIBUTING.md)
- [项目README](README.md)
- [官方React Native文档](https://reactnative.dev)

---

## 🎓 学习路径

**初级**:
1. 理解项目结构
2. 运行应用
3. 测试各项功能

**中级**:
1. 修改现有功能
2. 添加新的校园位置
3. 自定义语音提示

**高级**:
1. 实现新的服务
2. 优化路线算法
3. 扩展无障碍功能

---

## 📞 获取帮助

- 查看 [Issues](https://github.com/soundcampus/sound-campus/issues)
- 阅读 [DEVELOPMENT.md](DEVELOPMENT.md)
- 提交 [Pull Request](https://github.com/soundcampus/sound-campus/pulls)

---

祝您开发愉快！🎉
