/**
 * 游戏主逻辑
 * 整合所有模块，管理游戏状态和主循环
 */

class Game {
    constructor() {
        this.isGameRunning = false;
        this.score = 0;
        this.lastShotTime = 0;
        this.lastFrameTime = 0;
        this.deltaTime = 1;
        this.aimPosition = new THREE.Vector3();
        this.rawAimPosition = new THREE.Vector3();
        this.closestEnemy = null;
        this.animationFrameId = null;
    }

    /**
     * 初始化游戏
     */
    async init() {
        // 初始化所有模块
        uiManager.init();
        sceneManager.init();
        initEnemyManager(sceneManager.scene);
        initParticleManager(sceneManager.scene);

        // 初始化手势识别
        gestureManager.init((results) => this.onGestureResults(results));

        // 启动摄像头
        try {
            await gestureManager.startCamera();
        } catch (err) {
            uiManager.showLoadingError(err.message);
        }

        // 设置 UI 事件
        uiManager.setStartButtonCallback(() => this.startGame());

        // 启动渲染循环
        this.startAnimationLoop();
    }

    /**
     * 开始游戏
     */
    startGame() {
        uiManager.hideLoadingScreen();
        audioManager.init();
        audioManager.resume();
        this.isGameRunning = true;
        uiManager.updateStatus("ENGAGED");
    }

    /**
     * 手势识别结果处理
     * @param {Object} results - MediaPipe 识别结果
     */
    onGestureResults(results) {
        // 首次加载完成，显示开始按钮
        const loadingScreen = document.getElementById('loading_screen');
        const startBtn = document.getElementById('start_btn');
        
        if (loadingScreen && loadingScreen.style.display !== 'none' &&
            startBtn && startBtn.style.display !== 'block') {
            uiManager.showStartButton();
        }

        if (!this.isGameRunning) return;

        // 更新玩家状态
        this.updatePlayerState();
    }

    /**
     * 更新玩家状态（瞄准、射击）
     */
    updatePlayerState() {
        if (!gestureManager.isHandDetected()) {
            // 丢失追踪
            sceneManager.updateCrosshair(this.aimPosition, false, true);
            return;
        }

        // 获取关键点
        const indexTip = gestureManager.getIndexTip();
        const indexMCP = gestureManager.getIndexMCP();
        const thumbTip = gestureManager.getThumbTip();
        const wrist = gestureManager.getWrist();

        if (!indexTip || !wrist) return;

        // 坐标转换：MediaPipe -> NDC -> 世界坐标
        const ndc = gestureManager.landmarkToNDC(indexTip);
        const targetPos = sceneManager.screenToWorld(
            ndc.x,
            ndc.y,
            GameConfig.three.targetPlaneZ
        );

        this.rawAimPosition.copy(targetPos);

        // 磁吸逻辑
        this.closestEnemy = enemyManager.findClosestEnemy(
            this.rawAimPosition,
            1.5
        );

        let isLocked = false;
        if (this.closestEnemy) {
            // 平滑吸附
            this.aimPosition.lerp(this.closestEnemy.mesh.position, 0.4);
            isLocked = true;
        } else {
            // 无目标，跟随手指
            this.aimPosition.lerp(this.rawAimPosition, 0.5);
        }

        // 更新准心
        sceneManager.updateCrosshair(this.aimPosition, isLocked, false);

        // 绘制激光
        const laserStart = new THREE.Vector3(
            ndc.x * 2,
            ndc.y - 2,
            2
        );
        sceneManager.updateLaserLine(laserStart, this.aimPosition);

        // 射击检测
        this.checkShoot();
    }

    /**
     * 检测射击
     */
    checkShoot() {
        const triggerDist = gestureManager.getTriggerDistance();
        const now = Date.now();

        // 去抖动：距离小于阈值且距离上次射击超过冷却时间
        if (triggerDist < GameConfig.game.triggerThreshold &&
            (now - this.lastShotTime > GameConfig.game.shotCooldown)) {
            this.shoot();
            this.lastShotTime = now;
        }
    }

    /**
     * 执行射击
     */
    shoot() {
        audioManager.playShootSound();

        // 视觉反冲
        sceneManager.triggerRecoil();

        // 将 3D 坐标转回 2D 屏幕像素用于显示浮动文字
        const screenPos = sceneManager.worldToScreen(this.aimPosition);

        if (this.closestEnemy) {
            // 击中目标
            this.closestEnemy.hit();
            this.score += 100;
            uiManager.updateScore(this.score);
            audioManager.playHitSound();
            uiManager.showFloatText(
                screenPos.x,
                screenPos.y,
                "HIT!",
                "hit-text"
            );
        } else {
            // 未击中
            uiManager.showFloatText(
                screenPos.x,
                screenPos.y,
                "MISS",
                "miss-text"
            );
        }
    }

    /**
     * 启动主渲染循环
     */
    startAnimationLoop() {
        const animate = (currentTime) => {
            this.animationFrameId = requestAnimationFrame(animate);

            // 计算时间增量（用于帧率无关的动画）
            if (this.lastFrameTime === 0) {
                this.lastFrameTime = currentTime;
            }
            const frameTime = currentTime - this.lastFrameTime;
            this.lastFrameTime = currentTime;

            // 归一化时间增量（以 60fps 为基准）
            this.deltaTime = Math.min(frameTime / 16.67, 3);

            // 游戏逻辑更新
            if (this.isGameRunning) {
                // 更新敌人
                enemyManager.update(this.deltaTime);

                // 更新粒子效果
                particleManager.update(this.deltaTime);
            }

            // 渲染
            sceneManager.render();
        };

        this.animationFrameId = requestAnimationFrame(animate);
    }

    /**
     * 停止游戏
     */
    stop() {
        this.isGameRunning = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }
}

// 创建全局游戏实例
const game = new Game();

// 页面加载完成后初始化
window.onload = () => {
    game.init();
};

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Game, game };
}
