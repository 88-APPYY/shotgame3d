/**
 * UI 管理器
 * 管理游戏界面元素和状态显示
 */

class UIManager {
    constructor() {
        this.scoreDisplay = null;
        this.statusDisplay = null;
        this.loadingScreen = null;
        this.loadingText = null;
        this.loadingSubtext = null;
        this.loader = null;
        this.startBtn = null;
        this.uiLayer = null;
    }

    /**
     * 初始化 UI 管理器
     */
    init() {
        this.scoreDisplay = document.getElementById('score_display');
        this.statusDisplay = document.getElementById('status_display');
        this.loadingScreen = document.getElementById('loading_screen');
        this.loadingText = document.getElementById('loading_text');
        this.loadingSubtext = document.getElementById('loading_subtext');
        this.loader = document.querySelector('.loader');
        this.startBtn = document.getElementById('start_btn');
        this.uiLayer = document.getElementById('ui_layer');

        console.log("UIManager initialized:", {
            loadingScreen: !!this.loadingScreen,
            loadingText: !!this.loadingText,
            loader: !!this.loader,
            startBtn: !!this.startBtn
        });
    }

    /**
     * 更新分数显示
     * @param {number} score - 当前分数
     */
    updateScore(score) {
        if (this.scoreDisplay) {
            this.scoreDisplay.innerText = `SCORE: ${score}`;
        }
    }

    /**
     * 更新状态显示
     * @param {string} status - 状态文本
     */
    updateStatus(status) {
        if (this.statusDisplay) {
            this.statusDisplay.innerText = `SYSTEM: ${status}`;
        }
    }

    /**
     * 显示开始按钮
     */
    showStartButton() {
        console.log("UIManager: Showing start button");
        
        if (this.loadingText) {
            this.loadingText.style.display = 'none';
            console.log("  - Hide loading text");
        }
        if (this.loader) {
            this.loader.style.display = 'none';
            console.log("  - Hide loader");
        }
        if (this.startBtn) {
            this.startBtn.style.display = 'block';
            console.log("  - Show start button");
        }
    }

    /**
     * 隐藏加载界面
     */
    hideLoadingScreen() {
        if (this.loadingScreen) {
            this.loadingScreen.style.display = 'none';
        }
    }

    /**
     * 显示加载错误
     * @param {string} message - 错误信息
     */
    showLoadingError(message) {
        if (this.loadingText) {
            this.loadingText.innerText = "Camera Error: " + message;
        }
    }

    /**
     * 显示浮动文字（击中/未击中提示）
     * @param {number} x - 屏幕 X 坐标
     * @param {number} y - 屏幕 Y 坐标
     * @param {string} text - 显示文字
     * @param {string} className - CSS 类名
     */
    showFloatText(x, y, text, className) {
        const el = document.createElement('div');
        el.className = `float-text ${className}`;
        el.innerText = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        
        // 添加到 UI 层而不是 body
        if (this.uiLayer) {
            this.uiLayer.appendChild(el);
        } else {
            document.body.appendChild(el);
        }

        // 动画结束后移除
        setTimeout(() => {
            if (el.parentNode) {
                el.parentNode.removeChild(el);
            }
        }, 800);
    }

    /**
     * 设置开始按钮点击事件
     * @param {Function} callback - 回调函数
     */
    setStartButtonCallback(callback) {
        if (this.startBtn) {
            this.startBtn.addEventListener('click', callback);
        }
    }
}

// 创建全局 UI 管理器实例
const uiManager = new UIManager();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { UIManager, uiManager };
}
