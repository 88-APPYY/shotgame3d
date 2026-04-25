/**
 * 游戏核心配置
 * 集中管理所有配置参数，便于调整和优化
 */
const GameConfig = {
    // 摄像头配置
    camera: {
        width: 1280,
        height: 720
    },

    // 游戏参数
    game: {
        maxEnemies: 4,
        enemySpeed: 0.03,
        aimAssistRadius: 0.15,
        triggerThreshold: 0.06,
        shotCooldown: 300,
        enemyRespawnDelay: 500
    },

    // Three.js 场景配置
    three: {
        cameraFov: 75,
        nearPlane: 0.1,
        farPlane: 100,
        cameraZ: 5,
        targetPlaneZ: -2,
        pixelRatio: Math.min(window.devicePixelRatio, 2)
    },

    // 灯光配置
    lighting: {
        ambientIntensity: 0.6,
        directionalIntensity: 0.8,
        directionalPosition: { x: 2, y: 5, z: 5 }
    },

    // MediaPipe 配置
    mediaPipe: {
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.6
    },

    // 粒子效果配置
    particles: {
        explosionParticleCount: 10,
        explosionDuration: 20,
        explosionSpeed: 0.2,
        explosionFadeSpeed: 0.05
    },

    // 准心配置
    crosshair: {
        innerRadius: 0.08,
        outerRadius: 0.1,
        opacity: 0.8,
        normalColor: 0x00ffcc,
        lockedColor: 0xff0000,
        lostColor: 0x555555,
        lockedScale: 1.2,
        recoilScale: 1.5,
        recoilDuration: 100
    },

    // 激光线配置
    laser: {
        color: 0xff0000,
        lineWidth: 2,
        opacity: 0.6
    },

    // 音频配置
    audio: {
        shootFrequency: { start: 800, end: 100 },
        shootDuration: 0.1,
        shootType: 'sawtooth',
        shootVolume: 0.3,
        hitFrequency: { start: 1200, end: 2000 },
        hitDuration: 0.15,
        hitType: 'square',
        hitVolume: 0.3
    }
};

// 导出配置对象
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameConfig;
}
