# Clipboard Ninja 🥷

一个轻量级的 Electron 桌面应用，自动记录您的剪贴板历史。

![Platform](https://img.shields.io/badge/platform-Windows-blue)
![Electron](https://img.shields.io/badge/Electron-40.6.0-purple)
![License](https://img.shields.io/badge/license-MIT-green)

## 功能特性

### 核心功能
- 📋 **剪贴板监听** - 自动记录所有复制的文本内容
- 📜 **历史记录** - 列表形式展示，最新记录在最上方
- 👆 **点击复制** - 点击任意记录快速复制回剪贴板
- 💾 **数据持久化** - 关闭应用后历史记录不丢失（最多保存 100 条）

### 进阶功能
- 🔍 **搜索过滤** - 快速搜索历史记录
- 🗑️ **单条删除** - 悬停显示删除按钮，支持删除单条记录
- 🧹 **一键清空** - 确认后清空所有历史
- 📥 **系统托盘** - 关闭窗口时最小化到托盘，点击托盘图标显示
- ⌨️ **键盘导航** - 支持 Tab 键导航和 Enter 键复制

### UI 特色
- 🎨 **赛博朋克风格** - 液态玻璃态 + 霓虹配色
- ✨ **流畅动画** - 列表入场、悬停发光、复制反馈
- 🌙 **深色主题** - 护眼的深色界面

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动应用

```bash
npm start
```

## 打包发布

### 安装打包工具

```bash
npm install electron-builder --save-dev
```

### 打包命令

```bash
# 打包当前平台
npm run build

# 仅打包 Windows
npm run build:win

# 仅打包 macOS
npm run build:mac

# 仅打包 Linux
npm run build:linux
```

### 打包输出

打包完成后，在 `dist` 文件夹中找到：
- **Windows**: `Clipboard Ninja Setup.exe` (NSIS 安装包)
- **macOS**: `Clipboard Ninja.dmg`
- **Linux**: `Clipboard Ninja.AppImage`

## 项目结构

```
clipboard-ninja/
├── main.js          # 主进程 - 剪贴板监听、数据存储、窗口管理
├── preload.js       # 预加载脚本 - 安全通信桥接
├── renderer.js      # 渲染进程 - UI 交互逻辑
├── index.html       # 页面结构
├── styles.css       # 样式文件
├── package.json     # 项目配置
├── README.md        # 说明文档
└── dist/            # 打包输出目录
```

## 技术栈

- **Electron** - 桌面应用框架
- **原生 HTML/CSS/JS** - 无需前端框架
- **Node.js** - 后端逻辑
- **electron-builder** - 打包工具

## 数据存储

历史记录保存在用户数据目录：
- **Windows**: `%APPDATA%/clipboard-ninja/clipboard-history.json`

## 快捷操作

| 操作 | 说明 |
|------|------|
| 点击记录 | 复制内容到剪贴板 |
| Tab + Enter | 键盘复制 |
| 搜索框 | 过滤历史记录 |
| Esc | 关闭确认对话框 |

## 注意事项

- 应用会在后台持续监听剪贴板变化
- 关闭窗口不会退出程序，会最小化到系统托盘
- 如需完全退出，点击托盘图标选择"退出"

## 许可证

MIT License
