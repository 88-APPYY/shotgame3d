/**
 * Three.js 场景管理器
 * 负责场景初始化、相机、渲染器、灯光等管理
 */
class SceneManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.canvas = null;
        this.crosshair = null;
        this.laserLine = null;
    }

    /**
     * 初始化 Three.js 场景
     */
    init() {
        this.canvas = document.getElementById('output_canvas');
        
        // 创建场景
        this.scene = new THREE.Scene();
        
        // 创建相机
        const aspect = window.innerWidth / window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(
            GameConfig.three.cameraFov,
            aspect,
            GameConfig.three.nearPlane,
            GameConfig.three.farPlane
        );
        this.camera.position.z = GameConfig.three.cameraZ;

        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(GameConfig.three.pixelRatio);

        // 设置灯光
        this.setupLights();

        // 创建游戏对象
        this.createCrosshair();
        this.createLaserLine();

        // 窗口大小调整监听
        window.addEventListener('resize', () => this.onWindowResize());
    }

    /**
     * 设置场景灯光
     */
    setupLights() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(
            0xffffff,
            GameConfig.lighting.ambientIntensity
        );
        this.scene.add(ambientLight);

        // 方向光
        const dirLight = new THREE.DirectionalLight(
            0xffffff,
            GameConfig.lighting.directionalIntensity
        );
        dirLight.position.set(
            GameConfig.lighting.directionalPosition.x,
            GameConfig.lighting.directionalPosition.y,
            GameConfig.lighting.directionalPosition.z
        );
        this.scene.add(dirLight);
    }

    /**
     * 创建准心
     */
    createCrosshair() {
        const crosshairGeo = new THREE.RingGeometry(
            GameConfig.crosshair.innerRadius,
            GameConfig.crosshair.outerRadius,
            32
        );
        const crosshairMat = new THREE.MeshBasicMaterial({
            color: GameConfig.crosshair.normalColor,
            transparent: true,
            opacity: GameConfig.crosshair.opacity,
            side: THREE.DoubleSide
        });
        this.crosshair = new THREE.Mesh(crosshairGeo, crosshairMat);
        this.crosshair.position.z = 0;
        this.scene.add(this.crosshair);
    }

    /**
     * 创建激光线
     */
    createLaserLine() {
        const laserGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, 0, 0)
        ]);
        const laserMat = new THREE.LineBasicMaterial({
            color: GameConfig.laser.color,
            linewidth: GameConfig.laser.lineWidth,
            transparent: true,
            opacity: GameConfig.laser.opacity
        });
        this.laserLine = new THREE.Line(laserGeo, laserMat);
        this.scene.add(this.laserLine);
    }

    /**
     * 窗口大小调整
     */
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    /**
     * 渲染场景
     */
    render() {
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * 将屏幕坐标转换为世界坐标
     * @param {number} x - 屏幕 X 坐标 (-1 到 1)
     * @param {number} y - 屏幕 Y 坐标 (-1 到 1)
     * @param {number} targetZ - 目标 Z 平面
     * @returns {THREE.Vector3} 世界坐标
     */
    screenToWorld(x, y, targetZ = GameConfig.three.targetPlaneZ) {
        const vector = new THREE.Vector3(x, y, 0.5);
        vector.unproject(this.camera);
        const dir = vector.sub(this.camera.position).normalize();
        const distance = targetZ - this.camera.position.z;
        const targetPos = this.camera.position.clone().add(
            dir.multiplyScalar(distance / dir.z)
        );
        return targetPos;
    }

    /**
     * 将世界坐标转换为屏幕坐标
     * @param {THREE.Vector3} worldPos - 世界坐标
     * @returns {THREE.Vector2} 屏幕坐标 (像素)
     */
    worldToScreen(worldPos) {
        const screenPos = worldPos.clone().project(this.camera);
        return new THREE.Vector2(
            (screenPos.x * 0.5 + 0.5) * window.innerWidth,
            (-(screenPos.y * 0.5) + 0.5) * window.innerHeight
        );
    }

    /**
     * 更新准心位置和状态
     * @param {THREE.Vector3} position - 目标位置
     * @param {boolean} isLocked - 是否锁定目标
     * @param {boolean} isLost - 是否丢失追踪
     */
    updateCrosshair(position, isLocked = false, isLost = false) {
        if (!this.crosshair) return;

        this.crosshair.position.copy(position);

        if (isLost) {
            this.crosshair.material.color.setHex(GameConfig.crosshair.lostColor);
            this.crosshair.scale.set(1, 1, 1);
        } else if (isLocked) {
            this.crosshair.material.color.setHex(GameConfig.crosshair.lockedColor);
            this.crosshair.scale.set(
                GameConfig.crosshair.lockedScale,
                GameConfig.crosshair.lockedScale,
                1
            );
        } else {
            this.crosshair.material.color.setHex(GameConfig.crosshair.normalColor);
            this.crosshair.scale.set(1, 1, 1);
        }
    }

    /**
     * 更新激光线
     * @param {THREE.Vector3} start - 起点
     * @param {THREE.Vector3} end - 终点
     */
    updateLaserLine(start, end) {
        if (!this.laserLine) return;

        const positions = this.laserLine.geometry.attributes.position.array;
        positions[0] = start.x;
        positions[1] = start.y;
        positions[2] = start.z;
        positions[3] = end.x;
        positions[4] = end.y;
        positions[5] = end.z;
        this.laserLine.geometry.attributes.position.needsUpdate = true;
    }

    /**
     * 触发准心后坐力效果
     */
    triggerRecoil() {
        if (!this.crosshair) return;
        
        this.crosshair.scale.set(
            GameConfig.crosshair.recoilScale,
            GameConfig.crosshair.recoilScale,
            1
        );
        setTimeout(() => {
            this.crosshair.scale.set(1, 1, 1);
        }, GameConfig.crosshair.recoilDuration);
    }
}

// 创建全局场景管理器实例
const sceneManager = new SceneManager();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SceneManager, sceneManager };
}
