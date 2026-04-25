/**
 * 粒子效果管理器
 * 使用对象池优化性能，避免频繁创建和销毁对象
 */

class ParticlePool {
    constructor(scene, maxParticles = 100) {
        this.scene = scene;
        this.maxParticles = maxParticles;
        this.particles = [];
        this.activeParticles = [];
        this.particleGeometry = null;
        this.particleMaterial = null;

        this.init();
    }

    /**
     * 初始化粒子池
     */
    init() {
        // 创建共享的几何体和材质
        this.particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.maxParticles * 3);
        this.particleGeometry.setAttribute(
            'position',
            new THREE.BufferAttribute(positions, 3)
        );

        this.particleMaterial = new THREE.PointsMaterial({
            color: 0xffff00,
            size: 0.1,
            transparent: true,
            opacity: 1
        });

        // 创建粒子系统
        this.particleSystem = new THREE.Points(
            this.particleGeometry,
            this.particleMaterial
        );
        this.scene.add(this.particleSystem);

        // 初始化粒子数据
        for (let i = 0; i < this.maxParticles; i++) {
            this.particles.push({
                active: false,
                speed: new THREE.Vector3(),
                position: new THREE.Vector3(),
                life: 0,
                maxLife: 0
            });
        }
    }

    /**
     * 激活粒子
     * @param {THREE.Vector3} position - 起始位置
     * @param {THREE.Vector3} speed - 速度
     * @param {number} life - 生命周期（帧数）
     * @returns {boolean} 是否成功激活
     */
    activateParticle(position, speed, life) {
        const particle = this.particles.find(p => !p.active);
        if (!particle) return false;

        particle.active = true;
        particle.position.copy(position);
        particle.speed.copy(speed);
        particle.life = life;
        particle.maxLife = life;
        this.activeParticles.push(particle);
        return true;
    }

    /**
     * 更新所有活动粒子
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime = 1) {
        const positions = this.particleGeometry.attributes.position.array;
        let activeCount = 0;

        // 更新活动粒子
        for (let i = this.activeParticles.length - 1; i >= 0; i--) {
            const particle = this.activeParticles[i];
            
            // 更新位置
            particle.position.add(particle.speed.clone().multiplyScalar(deltaTime));
            particle.life -= deltaTime;

            if (particle.life <= 0) {
                // 粒子死亡
                particle.active = false;
                this.activeParticles.splice(i, 1);
            } else {
                // 更新几何体数据
                const idx = activeCount * 3;
                positions[idx] = particle.position.x;
                positions[idx + 1] = particle.position.y;
                positions[idx + 2] = particle.position.z;
                activeCount++;
            }
        }

        // 更新几何体
        this.particleGeometry.attributes.position.needsUpdate = true;
        this.particleGeometry.setDrawRange(0, activeCount);

        // 淡入淡出效果
        if (this.activeParticles.length > 0) {
            this.particleMaterial.opacity = Math.max(0, 
                this.activeParticles[0].life / this.activeParticles[0].maxLife
            );
        }
    }

    /**
     * 清除所有活动粒子
     */
    clear() {
        this.activeParticles.forEach(particle => {
            particle.active = false;
        });
        this.activeParticles = [];
        this.particleGeometry.setDrawRange(0, 0);
    }
}

class ParticleManager {
    constructor(scene) {
        this.scene = scene;
        this.particlePool = null;
    }

    /**
     * 初始化粒子管理器
     */
    init() {
        this.particlePool = new ParticlePool(this.scene, 200);
    }

    /**
     * 创建爆炸效果
     * @param {THREE.Vector3} position - 爆炸位置
     */
    createExplosion(position) {
        const particleCount = GameConfig.particles.explosionParticleCount;
        const speed = GameConfig.particles.explosionSpeed;
        const duration = GameConfig.particles.explosionDuration;

        for (let i = 0; i < particleCount; i++) {
            const particleSpeed = new THREE.Vector3(
                (Math.random() - 0.5) * speed,
                (Math.random() - 0.5) * speed,
                (Math.random() - 0.5) * speed
            );
            this.particlePool.activateParticle(position.clone(), particleSpeed, duration);
        }
    }

    /**
     * 更新所有粒子效果
     * @param {number} deltaTime - 时间增量
     */
    update(deltaTime = 1) {
        if (this.particlePool) {
            this.particlePool.update(deltaTime);
        }
    }
}

// 创建全局粒子管理器实例
let particleManager = null;

function initParticleManager(scene) {
    particleManager = new ParticleManager(scene);
    particleManager.init();
    return particleManager;
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { 
        ParticlePool, 
        ParticleManager, 
        initParticleManager, 
        particleManager 
    };
}
