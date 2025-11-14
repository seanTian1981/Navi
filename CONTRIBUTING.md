# 贡献指南

感谢您对声景校园的兴趣！我们欢迎各种形式的贡献，包括代码、文档、测试和反馈。

## 行为准则

本项目采纳了 [Contributor Covenant](https://www.contributor-covenant.org/) 行为准则。参与本项目即表示您同意遵守本准则。

### 我们的标准

在交互中，我们致力于创建一个开放、热烈和包容的社区。这包括：

- 使用热烈和包容的语言
- 尊重不同的观点和经验
- 接受建设性的批评
- 专注于社区最有利的事情
- 表现出同情心

### 不可接受的行为

包括但不限于：

- 使用性语言或性意象
- 人身攻击、贬损性评论
- 骚扰或恐吓
- 发布他人隐私信息
- 其他可能被合理认为不适当的行为

## 如何做贡献

### 报告 Bug

在提交 bug 报告前，请搜索现有问题，避免重复。如果找不到现有问题，请创建新的 issue 并包含：

- 清晰的标题和描述
- 重现 bug 的具体步骤
- 实际发生的行为
- 预期的行为
- 设备信息（Android 版本、设备型号等）
- 任何相关的错误日志

### 建议新功能

我们欢迎新的功能建议！提交建议时，请包括：

- 清晰的标题和描述
- 该功能解决的问题
- 建议的解决方案
- 替代解决方案
- 任何其他相关信息

### 提交代码更改

#### 1. Fork 和克隆仓库

```bash
# Fork 仓库（在 GitHub 上点击 Fork 按钮）
# 克隆您的 fork
git clone https://github.com/your-username/sound-campus.git
cd sound-campus

# 添加上游仓库
git remote add upstream https://github.com/soundcampus/sound-campus.git
```

#### 2. 创建特性分支

```bash
# 更新到最新的上游代码
git fetch upstream
git checkout upstream/main

# 创建特性分支
git checkout -b feature/your-feature-name
```

#### 3. 进行更改

- 遵循代码风格（见 [DEVELOPMENT.md](DEVELOPMENT.md)）
- 为您的更改编写测试
- 更新相关文档
- 确保所有测试通过

#### 4. 提交更改

```bash
# 添加文件
git add .

# 遵循提交消息规范（Conventional Commits）
git commit -m "feat(scope): description"

# 推送到您的 fork
git push origin feature/your-feature-name
```

#### 5. 创建 Pull Request

- 在 GitHub 上创建 PR
- 清楚地描述您的更改
- 参考相关的 issue（例：`Closes #123`）
- 确保 CI 通过

### 代码审查过程

- 维护者会审查您的 PR
- 可能会请求更改
- 一旦批准，您的 PR 将被合并

## 开发环境

详见 [DEVELOPMENT.md](DEVELOPMENT.md) 中的开发环境设置。

## 测试

- 为新代码编写测试
- 确保所有现有测试仍然通过
- 目标覆盖率 >= 80%

```bash
npm test
```

## 代码风格

项目使用以下工具来维护代码质量：

- **ESLint**: 检查代码质量
- **Prettier**: 自动格式化代码

```bash
# 检查代码风格
npm run lint

# 自动修复代码风格问题
npm run format
```

## 文档

- 更新 README.md 中的相关部分
- 为新功能添加文档
- 更新类型定义中的 JSDoc 注释
- 提供清晰的代码注释（特别是复杂逻辑）

## 许可证

通过向本项目贡献，您同意您的贡献将在 MIT 许可证下发布。

## 常见贡献类型

### 1. 修复 Bug

```bash
git checkout -b fix/bug-description
# 修复 bug...
git commit -m "fix: description of the bug fix"
```

### 2. 添加新功能

```bash
git checkout -b feature/feature-name
# 实现功能...
git commit -m "feat: description of the feature"
```

### 3. 改进文档

```bash
git checkout -b docs/documentation-improvement
# 更新文档...
git commit -m "docs: description of documentation changes"
```

### 4. 性能优化

```bash
git checkout -b perf/optimization-description
# 优化代码...
git commit -m "perf: description of performance improvement"
```

### 5. 重构代码

```bash
git checkout -b refactor/refactoring-description
# 重构代码...
git commit -m "refactor: description of refactoring"
```

## 需要帮助？

- 查看现有的 [Issues](https://github.com/soundcampus/sound-campus/issues)
- 阅读 [DEVELOPMENT.md](DEVELOPMENT.md)
- 加入我们的讨论社区
- 联系维护者

## 行为准则执行

如果您目睹或经历不可接受的行为，请向维护者报告。所有报告将被保密和适当处理。

感谢您的贡献，帮助使声景校园对所有盲人大学生更加无障碍！
