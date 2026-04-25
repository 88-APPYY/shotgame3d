# AR Gesture Shooter

一款基于浏览器的 AR 手势射击游戏，通过摄像头识别手势来瞄准并击落飞盘目标。

## 技术栈

- [Three.js r128](https://threejs.org/) — 3D 场景渲染
- [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands.html) — 实时手部关键点检测
- Web Audio API — 音效合成
- 原生 HTML5 / JavaScript，无需构建工具

## 玩法说明

1. 用浏览器打开 `ARshoot.html`，允许摄像头权限
2. 等待 AI 模型加载完成，点击 **START MISSION**
3. 将食指伸向屏幕，准心会跟随食指指尖移动
4. 准心靠近飞盘时会自动磁吸锁定（变红）
5. 将大拇指靠近食指根部（捏合手势）即可射击
6. 击中飞盘得 100 分，未命中显示 MISS

## 手势控制

| 手势 | 功能 |
|------|------|
| 食指指向 | 控制准心移动 |
| 拇指捏合食指根部 | 射击（冷却 300ms）|

## 运行方式

直接在浏览器中打开文件即可，推荐使用 Chrome / Edge：

```bash
# 方式一：直接双击打开
ARshoot.html

# 方式二：使用本地服务器（推荐，避免部分浏览器的摄像头权限限制）
npx serve .
# 然后访问 http://localhost:3000/ARshoot.html
```

> 注意：摄像头访问需要 HTTPS 或 localhost 环境，直接以 `file://` 协议打开可能被浏览器拦截。

## 配置参数

在 `ARshoot.html` 顶部的 `CONFIG` 对象中可调整游戏参数：

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `maxEnemies` | 4 | 同屏最大飞盘数量 |
| `enemySpeed` | 0.03 | 飞盘向中心移动速度 |
| `aimAssistRadius` | 0.15 | 磁吸辅助半径 |
| `triggerThreshold` | 0.06 | 射击触发距离阈值 |

## 浏览器兼容性

推荐使用支持 WebGL 和 MediaDevices API 的现代浏览器：
- Chrome 80+
- Edge 80+
- Firefox 75+（需手动开启摄像头权限）
