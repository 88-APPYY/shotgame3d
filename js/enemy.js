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

        // 随机生成在屏幕边缘外
        const angle = Math.random() * Math.PI * 2;
        const radius = 6;
        this.mesh.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            GameConfig.three.targetPlaneZ
        );

        // 旋转动画参数
        this.rotSpeed = (Math.random() - 0.5) * 0.2;
    }

    /**
     * 更新敌人
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime = 1) {
        if (!this.active) return;

        // 向中心移动 (使用 deltaTime 确保不同帧率下速度一致)
        const speed = GameConfig.game.enemySpeed * deltaTime;
        this.mesh.position.x -= this.mesh.position.x * speed;
        this.mesh.position.y -= this.mesh.position.y * speed;

        // 自转
        this.mesh.rotation.z += 0.1;

        // 如果太靠近中心，重置（模拟打到玩家）
        if (this.mesh.position.length() < 0.5) {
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
        // 预创建敌人对象池
        for (let i = 0; i < this.maxEnemies; i++) {
            const enemy = new Enemy(this.scene);
            enemy.reset();
            this.enemies.push(enemy);
        }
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
