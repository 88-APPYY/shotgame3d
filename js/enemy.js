/**
 * 敌人系统
 * 管理敌人生成、更新、碰撞检测和对象池
 */

class Enemy {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.active = false;
        this.rotSpeed = 0;
        
        this.createMesh();
    }

    /**
     * 创建敌人网格
     */
    createMesh() {
        const geometry = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16);
        const material = new THREE.MeshPhongMaterial({
            color: Math.random() * 0xffffff,
            emissive: 0x222222,
            shininess: 30
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.rotation.x = Math.PI / 2;
        this.mesh.visible = false;
        this.scene.add(this.mesh);
    }

    /**
     * 重置敌人位置和状态
     */
    reset() {
        this.active = true;
        this.mesh.visible = true;

        // 随机生成在屏幕边缘外 - 使用更宽的范围
        const angle = Math.random() * Math.PI * 2;
        const minRadius = 4;
        const maxRadius = 8;
        const radius = minRadius + Math.random() * (maxRadius - minRadius);
        
        const newX = Math.cos(angle) * radius;
        const newY = Math.sin(angle) * radius;
        
        this.mesh.position.set(
            newX,
            newY,
            GameConfig.three.targetPlaneZ
        );

        // 随机颜色
        const material = this.mesh.material;
        material.color.setHex(Math.random() * 0xffffff);

        // 旋转动画参数
        this.rotSpeed = (Math.random() - 0.5) * 0.2;
        
        console.log(`Enemy reset to: (${newX.toFixed(2)}, ${newY.toFixed(2)})`);
    }

    /**
     * 更新敌人
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime = 1) {
        if (!this.active) return;

        // 向中心移动 - 使用 lerp 平滑插值
        // 限制最大 lerpFactor，防止移动太快
        const maxLerpFactor = 0.1; // 每帧最多移动 10% 的距离
        const lerpFactor = Math.min(
            GameConfig.game.enemySpeed * deltaTime,
            maxLerpFactor
        );
        
        // 使用 lerp 确保移动平滑且不会超过目标
        this.mesh.position.x = THREE.MathUtils.lerp(
            this.mesh.position.x,
            0,
            lerpFactor
        );
        this.mesh.position.y = THREE.MathUtils.lerp(
            this.mesh.position.y,
            0,
            lerpFactor
        );

        // 自转
        this.mesh.rotation.z += 0.1 * deltaTime;

        // 调试：打印位置（每 60 帧打印一次）
        if (Math.random() < 0.01) {
            console.log(`Enemy position: (${this.mesh.position.x.toFixed(2)}, ${this.mesh.position.y.toFixed(2)}), lerpFactor: ${lerpFactor.toFixed(4)}`);
        }

        // 如果太靠近中心，重置（模拟打到玩家）
        if (this.mesh.position.length() < 0.5) {
            console.log(`Enemy reached center, resetting...`);
            this.reset();
        }
    }

    /**
     * 击中敌人
     */
    hit() {
        this.active = false;
        this.mesh.visible = false;
        particleManager.createExplosion(this.mesh.position.clone());
        
        setTimeout(() => {
            this.reset();
        }, GameConfig.game.enemyRespawnDelay);
    }

    /**
     * 计算与目标点的距离
     * @param {THREE.Vector3} position - 目标位置
     * @returns {number} 距离
     */
    distanceTo(position) {
        if (!this.active) return Infinity;
        return this.mesh.position.distanceTo(position);
    }
}

class EnemyManager {
    constructor(scene) {
        this.scene = scene;
        this.enemies = [];
        this.maxEnemies = GameConfig.game.maxEnemies;
    }

    /**
     * 初始化敌人管理器
     */
    init() {
        console.log(`EnemyManager: Initializing ${this.maxEnemies} enemies...`);
        
        // 预创建敌人对象池
        for (let i = 0; i < this.maxEnemies; i++) {
            const enemy = new Enemy(this.scene);
            enemy.reset();
            this.enemies.push(enemy);
            
            // 打印初始位置
            console.log(`Enemy ${i + 1} initial position: (${enemy.mesh.position.x.toFixed(2)}, ${enemy.mesh.position.y.toFixed(2)})`);
        }
        
        console.log(`EnemyManager: All enemies initialized`);
    }

    /**
     * 更新所有敌人
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime = 1) {
        this.enemies.forEach(enemy => enemy.update(deltaTime));
    }

    /**
     * 查找最近的敌人
     * @param {THREE.Vector3} position - 目标位置
     * @param {number} maxDistance - 最大查找距离
     * @returns {Enemy|null} 最近的敌人
     */
    findClosestEnemy(position, maxDistance = 1.5) {
        let closestDist = Infinity;
        let closestEnemy = null;

        this.enemies.forEach(enemy => {
            const dist = enemy.distanceTo(position);
            if (dist < maxDistance && dist < closestDist) {
                closestDist = dist;
                closestEnemy = enemy;
            }
        });

        return closestEnemy;
    }

    /**
     * 获取所有活动敌人
     * @returns {Enemy[]} 活动敌人数组
     */
    getActiveEnemies() {
        return this.enemies.filter(enemy => enemy.active);
    }
}

// 创建全局敌人管理器实例
let enemyManager = null;

function initEnemyManager(scene) {
    enemyManager = new EnemyManager(scene);
    enemyManager.init();
    return enemyManager;
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Enemy, EnemyManager, initEnemyManager, enemyManager };
}
