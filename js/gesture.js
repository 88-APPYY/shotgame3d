/**
 * MediaPipe 手势识别管理器
 * 处理摄像头输入和手势识别
 */

class GestureManager {
    constructor() {
        this.hands = null;
        this.camera = null;
        this.inputVideo = null;
        this.handLandmarks = null;
        this.onResultsCallback = null;
        this.isInitialized = false;
    }

    /**
     * 初始化手势识别
     * @param {Function} onResultsCallback - 识别结果回调
     */
    init(onResultsCallback) {
        this.onResultsCallback = onResultsCallback;
        this.inputVideo = document.getElementById('input_video');

        // 初始化 MediaPipe Hands
        this.hands = new Hands({
            locateFile: (file) => {
                return `https://unpkg.com/@mediapipe/hands@0.4.1646424915/${file}`;
            }
        });

        // 设置配置
        this.hands.setOptions({
            maxNumHands: GameConfig.mediaPipe.maxNumHands,
            modelComplexity: GameConfig.mediaPipe.modelComplexity,
            minDetectionConfidence: GameConfig.mediaPipe.minDetectionConfidence,
            minTrackingConfidence: GameConfig.mediaPipe.minTrackingConfidence
        });

        // 设置结果回调
        this.hands.onResults((results) => this.onResults(results));

        this.isInitialized = true;
    }

    /**
     * 启动摄像头
     * @returns {Promise} 启动结果
     */
    startCamera() {
        return new Promise((resolve, reject) => {
            if (!this.isInitialized) {
                reject(new Error('GestureManager not initialized'));
                return;
            }

            console.log("GestureManager: Starting camera...");

            const cameraUtils = new Camera(this.inputVideo, {
                onFrame: async () => {
                    try {
                        // 始终发送图像，确保 onResults 回调被触发
                        // 这是为了确保 MediaPipe 模型就绪后能显示开始按钮
                        await this.hands.send({ image: this.inputVideo });
                    } catch (error) {
                        console.error("MediaPipe Error:", error);
                    }
                },
                width: GameConfig.camera.width,
                height: GameConfig.camera.height
            });

            this.camera = cameraUtils;

            cameraUtils.start()
                .then(() => {
                    console.log("GestureManager: Camera started successfully");
                    resolve();
                })
                .catch(err => {
                    console.error("GestureManager: Camera failed to start", err);
                    reject(err);
                });
        });
    }

    /**
     * 处理识别结果
     * @param {Object} results - MediaPipe 识别结果
     */
    onResults(results) {
        // 更新手部关键点
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            this.handLandmarks = results.multiHandLandmarks[0];
        } else {
            this.handLandmarks = null;
        }

        // 调用回调
        if (this.onResultsCallback) {
            this.onResultsCallback(results);
        }
    }

    /**
     * 获取食指指尖位置（瞄准点）
     * @returns {Object|null} 关键点坐标
     */
    getIndexTip() {
        if (!this.handLandmarks) return null;
        return this.handLandmarks[8];
    }

    /**
     * 获取食指根部
     * @returns {Object|null} 关键点坐标
     */
    getIndexMCP() {
        if (!this.handLandmarks) return null;
        return this.handLandmarks[5];
    }

    /**
     * 获取大拇指指尖（扳机）
     * @returns {Object|null} 关键点坐标
     */
    getThumbTip() {
        if (!this.handLandmarks) return null;
        return this.handLandmarks[4];
    }

    /**
     * 获取手腕位置
     * @returns {Object|null} 关键点坐标
     */
    getWrist() {
        if (!this.handLandmarks) return null;
        return this.handLandmarks[0];
    }

    /**
     * 检查是否检测到手
     * @returns {boolean}
     */
    isHandDetected() {
        return this.handLandmarks !== null;
    }

    /**
     * 计算扳机距离（拇指到食指根部）
     * @returns {number} 距离
     */
    getTriggerDistance() {
        const thumbTip = this.getThumbTip();
        const indexMCP = this.getIndexMCP();
        
        if (!thumbTip || !indexMCP) return Infinity;

        return Math.sqrt(
            Math.pow(thumbTip.x - indexMCP.x, 2) +
            Math.pow(thumbTip.y - indexMCP.y, 2)
        );
    }

    /**
     * 将 MediaPipe 坐标转换为标准化设备坐标 (NDC)
     * @param {Object} landmark - MediaPipe 关键点
     * @returns {THREE.Vector2} NDC 坐标
     */
    landmarkToNDC(landmark) {
        // MediaPipe (0,0) 左上 -> (1,1) 右下
        // NDC (-1,-1) 左下 -> (1,1) 右上
        // 必须做镜像 (1 - x)，因为是自拍模式
        const x = (1 - landmark.x) * 2 - 1; // -1 to 1
        const y = -(landmark.y * 2 - 1);    // -1 to 1
        return new THREE.Vector2(x, y);
    }
}

// 创建全局手势管理器实例
const gestureManager = new GestureManager();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GestureManager, gestureManager };
}
