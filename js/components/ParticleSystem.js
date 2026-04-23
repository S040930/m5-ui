/**
 * ParticleSystem - 粒子系统组件
 * 负责管理粒子效果，实现粒子物理模拟，优化粒子渲染性能
 */
class ParticleSystem extends Component {
    constructor(renderer) {
        super(renderer);
        this.name = 'particleSystem';
        const dimensions = this.getDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.config = {
            count: 40,
            maxSpeed: 0.3,
            maxSize: 2,
            minSize: 0.5,
            maxAlpha: 0.4,
            minAlpha: 0.1,
            pulseSpeed: 0.02
        };
        this.colorCache = new Map();
        this.maxColorCacheSize = 64;
        
        // 使用TypedArray存储粒子数据，减少内存占用并提高访问速度
        // 每个粒子占用7个浮点数: x, y, vx, vy, size, alpha, pulse
        this.particleData = new Float32Array(this.config.count * 7);
        
        this.initParticles();
    }
    
    initParticles() {
        // 初始化粒子数据
        for (let i = 0; i < this.config.count; i++) {
            const offset = i * 7;
            this.particleData[offset] = Math.random() * this.width; // x
            this.particleData[offset + 1] = Math.random() * this.height; // y
            this.particleData[offset + 2] = (Math.random() - 0.5) * this.config.maxSpeed; // vx
            this.particleData[offset + 3] = (Math.random() - 0.5) * this.config.maxSpeed; // vy
            this.particleData[offset + 4] = Math.random() * (this.config.maxSize - this.config.minSize) + this.config.minSize; // size
            this.particleData[offset + 5] = Math.random() * (this.config.maxAlpha - this.config.minAlpha) + this.config.minAlpha; // alpha
            this.particleData[offset + 6] = Math.random() * Math.PI * 2; // pulse
        }
    }
    
    update(deltaTime, state, frameInfo) {
        super.update(deltaTime, state, frameInfo);
        
        for (let i = 0; i < this.config.count; i++) {
            const offset = i * 7;
            // 更新位置
            this.particleData[offset] += this.particleData[offset + 2]; // x += vx
            this.particleData[offset + 1] += this.particleData[offset + 3]; // y += vy
            // 更新脉冲
            this.particleData[offset + 6] += this.config.pulseSpeed;
            
            // 边界处理
            if (this.particleData[offset] < 0) this.particleData[offset] = this.width;
            if (this.particleData[offset] > this.width) this.particleData[offset] = 0;
            if (this.particleData[offset + 1] < 0) this.particleData[offset + 1] = this.height;
            if (this.particleData[offset + 1] > this.height) this.particleData[offset + 1] = 0;
        }
    }
    
    render(hue, frameInfo) {
        // 确保hue有默认值
        if (hue === undefined) {
            hue = 190;
        }
        super.render(hue, frameInfo);
        // Reduce cache cardinality to keep heap stable.
        const hueBucket = Math.round(hue / 6) * 6;
        
        for (let i = 0; i < this.config.count; i++) {
            const offset = i * 7;
            const x = this.particleData[offset];
            const y = this.particleData[offset + 1];
            const size = this.particleData[offset + 4];
            const alpha = this.particleData[offset + 5] * (0.6 + 0.4 * Math.sin(this.particleData[offset + 6]));
            const color = this.getColor(hueBucket, alpha);
            this.renderer.drawCircle(x, y, size, color);
        }
    }

    getColor(hue, alpha) {
        const alphaBucket = Math.max(0, Math.min(100, Math.round(alpha * 20) * 5));
        const key = `${hue}:${alphaBucket}`;
        
        // 实现LRU缓存淘汰策略
        if (this.colorCache.has(key)) {
            // 如果缓存中存在，先删除再重新添加，使其成为最近使用的项
            const value = this.colorCache.get(key);
            this.colorCache.delete(key);
            this.colorCache.set(key, value);
        } else {
            // 如果缓存中不存在，添加新项
            this.colorCache.set(key, `hsla(${hue}, 80%, 60%, ${alphaBucket / 100})`);
            // 如果缓存大小超过限制，删除最久未使用的项（即第一个项）
            if (this.colorCache.size > this.maxColorCacheSize) {
                const firstKey = this.colorCache.keys().next().value;
                this.colorCache.delete(firstKey);
            }
        }
        return this.colorCache.get(key);
    }
    
    setConfig(config) {
        this.config = { ...this.config, ...config };
        // 重新分配粒子数据数组
        this.particleData = new Float32Array(this.config.count * 7);
        this.initParticles();
        this.colorCache.clear();
    }
    
    getConfig() {
        return { ...this.config };
    }
    
    reset() {
        this.initParticles();
        this.colorCache.clear();
    }
    
    componentDidMount() {
        console.log('ParticleSystem mounted');
    }
    
    componentWillUnmount() {
        console.log('ParticleSystem unmounted');
    }
}
