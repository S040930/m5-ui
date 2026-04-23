/**
 * LyricDisplay - 歌词显示组件
 * 负责管理歌词显示和切换，实现歌词动画效果，支持自定义歌词
 */
class LyricDisplay extends Component {
    constructor(renderer) {
        super(renderer);
        this.name = 'lyricDisplay';
        const dimensions = this.getDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.centreX = dimensions.centerX;
        this.centreY = dimensions.centerY;
        this.config = {
            switchInterval: 3.5,
            transitionDuration: 0.6,
            fontSize: 15,
            font: '"JetBrains Mono", monospace',
            fontWeight: '700'
        };
        
        this.lyrics = [
            "NEON LIGHTS IN THE RAIN",
            "PULSING THROUGH THE VEINS",
            "DIGITAL DREAMS AWAKE",
            "EVERY STEP WE TAKE",
            "CODING THE FUTURE NOW"
        ];
        
        this.currentLyricIndex = 0;
        this.cachedFont = `${this.config.fontWeight} ${this.config.font}`;
        this.colorCache = new Map();
        this.maxColorCacheSize = 64;
    }
    
    update(deltaTime, state, frameInfo) {
        super.update(deltaTime, state, frameInfo);
        // 歌词切换逻辑在render方法中处理
    }
    
    getColor(type, hue, value, opacity) {
        const hueBucket = Math.round(hue / 6) * 6;
        const valueBucket = Math.round(value * 10) / 10;
        const opacityBucket = Math.max(0, Math.min(100, Math.round(opacity * 20) * 5));
        const key = `${type}:${hueBucket}:${valueBucket}:${opacityBucket}`;
        
        // 实现LRU缓存淘汰策略
        if (this.colorCache.has(key)) {
            // 如果缓存中存在，先删除再重新添加，使其成为最近使用的项
            const value = this.colorCache.get(key);
            this.colorCache.delete(key);
            this.colorCache.set(key, value);
        } else {
            // 如果缓存中不存在，添加新项
            let color;
            if (type === 'hsla') {
                color = `hsla(${hueBucket}, 100%, ${value * 100}%, ${opacityBucket / 100})`;
            } else if (type === 'rgba') {
                color = `rgba(255, 255, 255, ${opacityBucket / 100})`;
            }
            if (color) {
                this.colorCache.set(key, color);
                // 如果缓存大小超过限制，删除最久未使用的项（即第一个项）
                if (this.colorCache.size > this.maxColorCacheSize) {
                    const firstKey = this.colorCache.keys().next().value;
                    this.colorCache.delete(firstKey);
                }
            }
        }
        return this.colorCache.get(key) || '#ffffff';
    }
    
    render(hue, frameInfo) {
        // 确保hue有默认值
        if (hue === undefined) {
            hue = 190;
        }
        super.render(hue, frameInfo);
        
        const time = frameInfo.nowSec;
        const { switchInterval, transitionDuration, fontSize } = this.config;
        
        // 确定当前歌词和过渡状态
        const cycleTime = time % (this.lyrics.length * switchInterval);
        const rawIndex = Math.floor(cycleTime / switchInterval);
        const inCycleTime = cycleTime % switchInterval;
        
        if (rawIndex !== this.currentLyricIndex) {
            this.currentLyricIndex = rawIndex;
        }
        
        let opacity = 1;
        let offsetY = 0;
        
        if (inCycleTime < transitionDuration) {
            // 淡入
            const t = inCycleTime / transitionDuration;
            opacity = this.easeOutExpo(t);
            offsetY = (1 - t) * 8;
        } else if (inCycleTime > switchInterval - transitionDuration) {
            // 淡出
            const t = (switchInterval - inCycleTime) / transitionDuration;
            opacity = this.easeOutExpo(t);
            offsetY = -(1 - t) * 8;
        }
        
        const breath = (Math.sin(time * 1.5) * 0.5 + 0.5);
        const currentText = this.lyrics[this.currentLyricIndex];
        
        this.renderer.save();
        
        // 发光层
        const ctx = this.renderer.getContext();
        ctx.shadowBlur = 12 + breath * 8;
        ctx.shadowColor = this.getColor('hsla', hue, 0.5, 0.5 * opacity);
        
        this.renderer.drawText(
            currentText, 
            this.centreX, 
            this.centreY - 10 + offsetY, 
            this.getColor('rgba', hue, 1, (0.75 + breath * 0.25) * opacity),
            fontSize, 
            'center',
            this.cachedFont
        );
        
        // 次级发光（更宽、更柔和）
        ctx.shadowBlur = 30;
        ctx.shadowColor = this.getColor('hsla', hue, 0.5, 0.15 * opacity);
        
        this.renderer.drawText(
            currentText, 
            this.centreX, 
            this.centreY - 10 + offsetY, 
            this.getColor('rgba', hue, 1, (0.75 + breath * 0.25) * opacity),
            fontSize, 
            'center',
            this.cachedFont
        );
        
        this.renderer.restore();
        
        // 歌词下方装饰线
        this.renderer.drawLine(
            this.centreX - 60 * opacity, 
            this.centreY + 18, 
            this.centreX + 60 * opacity, 
            this.centreY + 18, 
            this.getColor('hsla', hue, 0.5, 0.2 * opacity),
            1
        );
    }
    
    setLyrics(lyrics) {
        if (Array.isArray(lyrics) && lyrics.length > 0) {
            this.lyrics = lyrics;
            this.currentLyricIndex = 0;
        }
    }
    
    getLyrics() {
        return [...this.lyrics];
    }
    
    setConfig(config) {
        this.config = { ...this.config, ...config };
        this.cachedFont = `${this.config.fontWeight} ${this.config.font}`;
        this.colorCache.clear();
    }
    
    getConfig() {
        return { ...this.config };
    }
    
    reset() {
        this.currentLyricIndex = 0;
        this.colorCache.clear();
    }
    
    easeOutExpo(x) {
        return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    }
    
    componentDidMount() {
        console.log('LyricDisplay mounted');
    }
    
    componentWillUnmount() {
        console.log('LyricDisplay unmounted');
    }
}
