/**
 * 音频管理器
 * 使用 Web Audio API 合成音效
 */

class AudioManager {
    constructor() {
        this.audioCtx = null;
        this.isInitialized = false;
    }

    /**
     * 初始化音频上下文
     * 需要在用户交互后调用（浏览器安全策略）
     */
    init() {
        if (this.isInitialized) return;

        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioContext();
        this.isInitialized = true;
    }

    /**
     * 播放射击音效
     */
    playShootSound() {
        if (!this.isInitialized || !this.audioCtx) return;

        const config = GameConfig.audio;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = config.shootType;
        osc.frequency.setValueAtTime(
            config.shootFrequency.start,
            this.audioCtx.currentTime
        );
        osc.frequency.exponentialRampToValueAtTime(
            config.shootFrequency.end,
            this.audioCtx.currentTime + config.shootDuration
        );

        gain.gain.setValueAtTime(
            config.shootVolume,
            this.audioCtx.currentTime
        );
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            this.audioCtx.currentTime + config.shootDuration
        );

        osc.start();
        osc.stop(this.audioCtx.currentTime + config.shootDuration);
    }

    /**
     * 播放击中音效
     */
    playHitSound() {
        if (!this.isInitialized || !this.audioCtx) return;

        const config = GameConfig.audio;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = config.hitType;
        osc.frequency.setValueAtTime(
            config.hitFrequency.start,
            this.audioCtx.currentTime
        );
        osc.frequency.exponentialRampToValueAtTime(
            config.hitFrequency.end,
            this.audioCtx.currentTime + config.hitDuration
        );

        gain.gain.setValueAtTime(
            config.hitVolume,
            this.audioCtx.currentTime
        );
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            this.audioCtx.currentTime + config.hitDuration
        );

        osc.start();
        osc.stop(this.audioCtx.currentTime + config.hitDuration);
    }

    /**
     * 恢复音频上下文（处理浏览器自动暂停）
     */
    resume() {
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }
}

// 创建全局音频管理器实例
const audioManager = new AudioManager();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AudioManager, audioManager };
}
