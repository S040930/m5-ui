# M5 Core S3 屏幕模拟器

一个专业的 M5 Core S3 屏幕显示模拟器，用于实时可视化 UI 设计，无需烧录固件即可预览效果。

## 功能特性

- ✅ **精确的屏幕模拟** - 准确复制 M5 Core S3 的 2.0" IPS 屏幕（320×240 分辨率）
- ✅ **RGB565 颜色支持** - 真实还原设备的色彩显示
- ✅ **触摸交互模拟** - 支持鼠标和触摸事件
- ✅ **实时 UI 预览** - 即时查看 UI 设计效果
- ✅ **代码编辑器** - 内置代码编辑器，支持实时更新
- ✅ **性能监控** - 实时显示帧率和内存使用情况
- ✅ **多倍缩放** - 支持 1x-4x 缩放，方便细节查看
- ✅ **亮度调节** - 模拟不同亮度下的显示效果

## 快速开始

### 方法 1: 直接打开（推荐）

1. 进入项目目录：
   ```bash
   cd m5cores3-simulator
   ```

2. 用浏览器打开 `index.html`：
   ```bash
   open index.html  # macOS
   # 或
   xdg-open index.html  # Linux
   # 或直接在浏览器中打开文件
   ```

### 方法 2: 使用本地服务器

1. 安装 Python（如果尚未安装）

2. 启动本地服务器：
   ```bash
   # Python 3
   python3 -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```

3. 在浏览器中访问：
   ```
   http://localhost:8000
   ```

### 方法 3: 使用 VS Code Live Server

1. 安装 VS Code 扩展 "Live Server"

2. 右键点击 `index.html`，选择 "Open with Live Server"

## 项目结构

```
m5cores3-simulator/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── display.js      # 显示模拟器核心
│   ├── ui.js           # UI 组件移植
│   ├── touch.js        # 触摸交互模拟
│   └── app.js          # 主应用逻辑
├── assets/
│   └── fonts/          # 字体资源
└── README.md           # 本文档
```

## 使用指南

### 基本操作

1. **播放控制**
   - 点击播放/暂停按钮控制黑胶唱片旋转
   - 使用上一曲/下一曲按钮模拟切换歌曲

2. **显示调整**
   - 亮度滑块：调节屏幕亮度（0-100%）
   - 缩放滑块：调整显示比例（1x-4x）
   - 网格开关：显示/隐藏像素网格

3. **歌曲信息**
   - 在输入框中输入歌曲名和艺术家名
   - 信息会实时更新到 UI 上

4. **设备按钮**
   - A/B/C 按钮模拟设备上的物理按钮

### UI 代码编辑

1. 在右侧代码编辑器中修改 UI 代码
2. 点击"刷新 UI"按钮应用更改
3. 支持的 API：
   - `display.drawPixel(x, y, color)`
   - `display.drawRect(x, y, width, height, color, filled)`
   - `display.drawCircle(x, y, radius, color, filled)`
   - `display.drawLine(x1, y1, x2, y2, color, width)`
   - `display.drawText(text, x, y, color, fontSize, align)`

### 从固件代码移植 UI

#### 步骤 1: 提取 UI 元素

从 `components/ui_display/ui_display.c` 中提取 UI 元素：

```c
// 示例：黑胶唱片参数
#define VINYL_CENTER_X    150
#define VINYL_CENTER_Y    90
#define VINYL_RADIUS      70
```

#### 步骤 2: 转换颜色格式

将 RGB565 颜色转换为十六进制：

```javascript
// C 代码
#define COLOR_GOLD  0xD4AF

// JavaScript 代码
const COLOR_GOLD = display.rgb565ToHex(0xD4AF); // "#D4A000"
```

#### 步骤 3: 重绘 UI 元素

使用 Canvas API 重绘 UI 元素：

```javascript
// 绘制黑胶唱片
display.drawCircle(150, 90, 70, '#000000', true);

// 绘制金色边框
display.ctx.strokeStyle = '#D4AF37';
display.ctx.lineWidth = 3;
display.ctx.beginPath();
display.ctx.arc(150, 90, 70, 0, Math.PI * 2);
display.ctx.stroke();
```

## 开发环境设置

### 系统要求

- 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+, Edge 90+）
- 支持 ES6+ JavaScript
- 支持 Canvas 2D API

### 推荐开发工具

1. **VS Code** - 代码编辑
   - 扩展推荐：
     - Live Server - 实时预览
     - JavaScript (ES6) code snippets - 代码片段
     - Prettier - 代码格式化

2. **Chrome DevTools** - 调试
   - Performance Monitor - 性能监控
   - Canvas Inspector - Canvas 调试

### 调试技巧

1. **查看帧率**
   ```javascript
   console.log('当前帧率:', app.display.fps);
   ```

2. **导出截图**
   ```javascript
   app.display.downloadScreenshot();
   ```

3. **获取触摸坐标**
   ```javascript
   const coords = app.touch.getTouchCoordinates();
   console.log('触摸位置:', coords.x, coords.y);
   ```

## 高级功能

### 自定义 UI 组件

创建自定义 UI 组件：

```javascript
class CustomButton {
    constructor(display, x, y, width, height, label) {
        this.display = display;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.label = label;
    }
    
    render() {
        this.display.drawRect(this.x, this.y, this.width, this.height, '#D4AF37', false);
        this.display.drawText(this.label, this.x + this.width/2, this.y + this.height/2 - 7, '#D4AF37', 14, 'center');
    }
}
```

### 动画效果

添加动画效果：

```javascript
let angle = 0;

function animate() {
    angle += 2;
    if (angle >= 360) angle -= 360;
    
    // 应用旋转
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(angle * Math.PI / 180);
    // 绘制内容...
    ctx.restore();
    
    requestAnimationFrame(animate);
}
```

## 常见问题

### Q: 为什么颜色显示不准确？

A: M5 Core S3 使用 RGB565 格式（16位色），而浏览器使用 RGB888（24位色）。模拟器已实现颜色转换，但可能存在细微差异。

### Q: 如何模拟触摸事件？

A: 模拟器支持鼠标点击和移动事件，也支持触摸屏设备的触摸事件。触摸坐标会自动转换为屏幕坐标。

### Q: 可以导出 UI 设计吗？

A: 可以！调用 `app.display.downloadScreenshot()` 即可下载当前屏幕截图。

### Q: 如何同步固件代码和模拟器代码？

A: 建议创建一个共享的配置文件，定义颜色、尺寸等常量，然后在两个环境中引用。

## 更新日志

### v1.0.0 (2026-04-21)
- ✨ 初始版本发布
- ✨ 实现基础屏幕模拟
- ✨ 移植黑胶播放器 UI
- ✨ 添加触摸交互模拟
- ✨ 集成代码编辑器

## 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 联系方式

- 项目主页：[GitHub Repository]
- 问题反馈：[GitHub Issues]

---

**Happy Coding!** 🎵
