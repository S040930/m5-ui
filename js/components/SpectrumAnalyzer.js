/**
 * SpectrumAnalyzer - 频谱分析器组件
 * 负责实现频谱分析效果，优化频谱计算性能，提供不同的频谱显示模式
 */
class SpectrumAnalyzer extends Component {
    constructor(renderer) {
        super(renderer);
        this.name = 'spectrumAnalyzer';
        const dimensions = this.getDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.centreX = dimensions.centerX;
        this.centreY = dimensions.centerY;
        this.barOffset = 130;
        this.config = {
            barCount: 6,
            barWidth: 6,
            barGap: 2,
            maxBarHeight: 100,
            baseY: this.centreY + 75,
            animationSpeed: 0.15
        };
        
        // 使用TypedArray存储频谱数据，减少内存占用并提高访问速度
        this.spectrumBands = new Float32Array(this.config.barCount);
        this.gradientCache = new Map();
        this.maxGradientCacheSize = 64;
    }
    
    update(deltaTime, state, frameInfo) {
        super.update(deltaTime, state, frameInfo);
        
        const isPlaying = state.isPlaying;
        
        if (isPlaying) {
            const t = frameInfo.nowSec;
            
            // 生成模拟的频谱数据
            for (let i = 0; i < this.spectrumBands.length; i++) {
                const freq = 3 + i * 1.5;
                const phase = i * 0.7;
                const target = Math.abs(Math.sin(t * freq + phase) * 0.5 + Math.sin(t * freq * 2.3 + phase) * 0.3) + 0.05;
                this.spectrumBands[i] += (target - this.spectrumBands[i]) * this.config.animationSpeed;
            }
        } else {
            // 逐渐衰减
            for (let i = 0; i < this.spectrumBands.length; i++) {
                this.spectrumBands[i] *= 0.92;
            }
        }
    }
    
    render(hue, frameInfo) {
        // 确保hue有默认值
        if (hue === undefined) {
            hue = 190;
        }
        super.render(hue, frameInfo);
        
        const { barCount, barWidth, barGap, maxBarHeight, baseY } = this.config;
        
        const groupWidth = barCount * (barWidth + barGap) - barGap;
        const leftStart = this.centreX - this.barOffset - groupWidth / 2;
        const rightStart = this.centreX + this.barOffset - groupWidth / 2;
        
        for (let i = 0; i < barCount; i++) {
            const band = this.spectrumBands[i] || 0;
            const barHeight = Math.max(3, maxBarHeight * band);
            
            const xLeft = leftStart + i * (barWidth + barGap);
            const xRight = rightStart + i * (barWidth + barGap);
            
            this.drawSingleBar(xLeft, baseY, barWidth, barHeight, hue);
            this.drawSingleBar(xRight, baseY, barWidth, barHeight, hue);
        }
    }
    
    drawSingleBar(x, yBase, width, height, hue) {
        const gradient = this.getGradient(x, yBase, height, hue);
        
        this.renderer.drawRoundedRect(x, yBase - height, width, height, 2, gradient);
        
        // 顶部高光
        this.renderer.drawRect(x, yBase - height, width, 1, `hsla(${hue}, 100%, 80%, 0.6)`);
    }

    getGradient(x, yBase, height, hue) {
        const hueBucket = Math.round(hue / 6) * 6;
        const heightBucket = Math.max(3, Math.round(height / 4) * 4);
        const key = `${hueBucket}:${heightBucket}`;

        // 实现LRU缓存淘汰策略
        if (this.gradientCache.has(key)) {
            // 如果缓存中存在，先删除再重新添加，使其成为最近使用的项
            const value = this.gradientCache.get(key);
            this.gradientCache.delete(key);
            this.gradientCache.set(key, value);
        } else {
            // 如果缓存中不存在，添加新项
            const gradient = this.renderer.createLinearGradient(x, yBase, x, yBase - heightBucket, [
                `hsla(${hueBucket}, 100%, 50%, 0.03)`,
                `hsla(${hueBucket}, 100%, 55%, 0.4)`,
                `hsla(${hueBucket}, 100%, 65%, 0.9)`
            ]);
            this.gradientCache.set(key, gradient);
            // 如果缓存大小超过限制，删除最久未使用的项（即第一个项）
            if (this.gradientCache.size > this.maxGradientCacheSize) {
                const firstKey = this.gradientCache.keys().next().value;
                this.gradientCache.delete(firstKey);
            }
        }

        return this.gradientCache.get(key);
    }
    
    setConfig(config) {
        this.config = { ...this.config, ...config };
        // 重新分配频谱数据数组
        this.spectrumBands = new Float32Array(this.config.barCount);
        this.gradientCache.clear();
    }
    
    getConfig() {
        return { ...this.config };
    }
    
    reset() {
        // 重置频谱数据
        for (let i = 0; i < this.spectrumBands.length; i++) {
            this.spectrumBands[i] = 0;
        }
        this.gradientCache.clear();
    }
    
    componentDidMount() {
        console.log('SpectrumAnalyzer mounted');
    }
    
    componentWillUnmount() {
        console.log('SpectrumAnalyzer unmounted');
    }
}
