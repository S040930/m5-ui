/**
 * DecorativeElements - 装饰元素组件
 * 负责管理装饰元素，实现装饰元素动画，支持不同的装饰风格
 */
class DecorativeElements extends Component {
    constructor(renderer) {
        super(renderer);
        this.name = 'decorativeElements';
        const dimensions = this.getDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.centreX = dimensions.centerX;
        this.centreY = dimensions.centerY;
        this.config = {
            margin: 12,
            bracketLength: 18,
            dotSpacing: 10,
            dotCount: 5,
            dotSize: 1.5
        };
        this.cornerPaths = [];
        this.scanlineCanvas = null;
        this.scanlineCtx = null;
        this.colorCache = new Map();
        this.maxColorCacheSize = 64;
        this.initStaticLayers();
    }
    
    initStaticLayers() {
        const { margin, bracketLength } = this.config;
        // 使用一维数组存储角落路径，减少对象创建和内存占用
        // 每个路径包含6个值: x1, y1, x2, y2, x3, y3
        this.cornerPaths = new Float32Array([
            // 左上角
            margin + bracketLength, margin,
            margin, margin,
            margin, margin + bracketLength,
            // 右上角
            this.width - margin - bracketLength, margin,
            this.width - margin, margin,
            this.width - margin, margin + bracketLength,
            // 左下角
            margin + bracketLength, this.height - margin,
            margin, this.height - margin,
            margin, this.height - margin - bracketLength,
            // 右下角
            this.width - margin - bracketLength, this.height - margin,
            this.width - margin, this.height - margin,
            this.width - margin, this.height - margin - bracketLength
        ]);

        this.scanlineCanvas = this.renderer.createOffscreenCanvas(this.width, this.height);
        this.scanlineCtx = this.scanlineCanvas.getContext('2d');
        this.scanlineCtx.clearRect(0, 0, this.width, this.height);
        this.scanlineCtx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        for (let y = 0; y < this.height; y += 3) {
            this.scanlineCtx.fillRect(0, y, this.width, 1);
        }
    }

    update(deltaTime, state, frameInfo) {
        super.update(deltaTime, state, frameInfo);
        // 装饰元素的动画逻辑在render方法中处理
    }
    
    getColor(hue, saturation, lightness, alpha) {
        const hueBucket = Math.round(hue / 6) * 6;
        const alphaBucket = Math.max(0, Math.min(100, Math.round(alpha * 20) * 5));
        const key = `${hueBucket}:${saturation}:${lightness}:${alphaBucket}`;
        
        // 实现LRU缓存淘汰策略
        if (this.colorCache.has(key)) {
            // 如果缓存中存在，先删除再重新添加，使其成为最近使用的项
            const value = this.colorCache.get(key);
            this.colorCache.delete(key);
            this.colorCache.set(key, value);
        } else {
            // 如果缓存中不存在，添加新项
            this.colorCache.set(key, `hsla(${hueBucket}, ${saturation}%, ${lightness}%, ${alphaBucket / 100})`);
            // 如果缓存大小超过限制，删除最久未使用的项（即第一个项）
            if (this.colorCache.size > this.maxColorCacheSize) {
                const firstKey = this.colorCache.keys().next().value;
                this.colorCache.delete(firstKey);
            }
        }
        return this.colorCache.get(key);
    }
    
    render(hue, frameInfo) {
        // 确保hue有默认值
        if (hue === undefined) {
            hue = 190;
        }
        super.render(hue, frameInfo);
        
        const time = frameInfo.nowSec;
        const { dotSpacing, dotCount, dotSize } = this.config;
        
        // 绘制角括号
        const bracketColor = this.getColor(hue, 60, 40, 0.15);

        // 绘制四个角落的括号
        for (let i = 0; i < 4; i++) {
            const offset = i * 6;
            const points = [
                { x: this.cornerPaths[offset], y: this.cornerPaths[offset + 1] },
                { x: this.cornerPaths[offset + 2], y: this.cornerPaths[offset + 3] },
                { x: this.cornerPaths[offset + 4], y: this.cornerPaths[offset + 5] }
            ];
            this.renderer.drawPath(points, bracketColor, false);
        }
        
        // 绘制振荡点
        const dotY = this.centreY + 45;
        const startIdx = Math.floor(-dotCount / 2);
        const endIdx = Math.floor(dotCount / 2);
        
        for (let i = startIdx; i <= endIdx; i++) {
            const dotX = this.centreX + i * dotSpacing;
            const dotAlpha = 0.2 + 0.15 * Math.sin(time * 3 + i * 0.8);
            const dotColor = this.getColor(hue, 80, 60, dotAlpha);
            this.renderer.drawCircle(dotX, dotY, dotSize, dotColor);
        }
        
        // 绘制扫描线
        this.drawScanlines();
    }
    
    drawScanlines() {
        // 保存当前状态
        const originalCompositeOperation = this.renderer.getContext().globalCompositeOperation;
        
        // 设置叠加模式
        this.renderer.setGlobalCompositeOperation('overlay');
        this.renderer.drawImage(this.scanlineCanvas, 0, 0, this.width, this.height);
        
        // 恢复原始状态
        this.renderer.setGlobalCompositeOperation(originalCompositeOperation);
    }
    
    setConfig(config) {
        this.config = { ...this.config, ...config };
        this.initStaticLayers();
        this.colorCache.clear();
    }
    
    getConfig() {
        return { ...this.config };
    }
    
    reset() {
        this.initStaticLayers();
        this.colorCache.clear();
    }
    
    componentDidMount() {
        console.log('DecorativeElements mounted');
    }
    
    componentWillUnmount() {
        console.log('DecorativeElements unmounted');
    }
}
