/**
 * UIManager - UI管理器
 * 负责管理所有UI组件，协调组件间的交互，处理全局状态，管理渲染循环
 */
class UIManager extends Composite {
    constructor(canvasId) {
        const renderer = new CanvasRenderer(canvasId);
        super(renderer);
        
        this.name = 'UIManager';
        this.renderer = renderer;
        const dimensions = this.renderer.getDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.centerX = dimensions.centerX;
        this.centerY = dimensions.centerY;
        
        // 状态管理
        this.state = {
            isPlaying: false,
            progress: 0,
            songTitle: 'LYRIC_VISUALIZER',
            artistName: 'M5_SIM_ENGINE',
            hue: 190,
            pitchLevel: 0
        };
        
        // 初始化组件
        this.initComponents();
        
        this.lastFrameTime = performance.now();
        this.animationId = null;
        this.frameListeners = new Set();
        this.lastFrameMetrics = {
            nowMs: this.lastFrameTime,
            nowSec: this.lastFrameTime / 1000,
            deltaTime: 0,
            updateDurationMs: 0,
            renderDurationMs: 0,
            frameDurationMs: 0,
            fps: 0
        };
        
        // 生命周期方法
        this.componentDidMount();
    }
    
    // 初始化组件
    initComponents() {
        // 创建并添加组件
        this.particleSystem = new ParticleSystem(this.renderer);
        this.spectrumAnalyzer = new SpectrumAnalyzer(this.renderer);
        this.lyricDisplay = new LyricDisplay(this.renderer);
        this.decorativeElements = new DecorativeElements(this.renderer);
        
        // 使用组合模式添加组件
        this.addAll([
            this.particleSystem,
            this.spectrumAnalyzer,
            this.lyricDisplay,
            this.decorativeElements
        ]);
    }
    
    start() {
        if (!this.animationId) {
            this.animate();
        }
    }
    
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    animate() {
        const frameStart = performance.now();
        const now = frameStart;
        const deltaTime = (now - this.lastFrameTime) / 1000;
        this.lastFrameTime = now;
        const frameInfo = {
            nowMs: now,
            nowSec: now / 1000
        };
        
        // 更新状态
        const updateStart = performance.now();
        this.updateState(deltaTime, frameInfo);
        
        // 更新组件（使用组合模式的递归更新）
        this.update(deltaTime, this.state, frameInfo);
        const updateDurationMs = performance.now() - updateStart;
        
        // 渲染
        const renderStart = performance.now();
        this.render(frameInfo);
        const renderDurationMs = performance.now() - renderStart;
        const frameDurationMs = performance.now() - frameStart;
        const fps = deltaTime > 0 ? 1 / deltaTime : 0;

        this.lastFrameMetrics = {
            nowMs: frameInfo.nowMs,
            nowSec: frameInfo.nowSec,
            deltaTime,
            updateDurationMs,
            renderDurationMs,
            frameDurationMs,
            fps
        };
        this.emitFrame(this.lastFrameMetrics);
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    updateState(deltaTime, frameInfo) {
        if (this.state.isPlaying) {
            const t = frameInfo.nowSec;
            this.state.pitchLevel = Math.abs(Math.sin(t * 4) * 0.5 + Math.sin(t * 13) * 0.4) + 0.1;
            this.state.hue = (190 + Math.sin(t * 0.4) * 60) % 360;
        } else {
            this.state.pitchLevel *= 0.88;
        }
    }
    
    // 主渲染方法
    render(frameInfo) {
        // 清空画布
        this.renderer.clear();
        
        // 使用批处理优化渲染性能
        this.renderer.beginBatch();
        
        // 渲染组件（使用组合模式的递归渲染）
        this.renderComponents(this.state.hue, frameInfo);
        
        // 结束批处理
        this.renderer.endBatch();
    }
    
    // 渲染组件
    renderComponents(hue, frameInfo) {
        // 确保hue有默认值
        if (hue === undefined) {
            hue = 190;
        }
        super.render(hue, frameInfo);
    }
    
    // 重写update方法，传递状态
    update(deltaTime, state, frameInfo) {
        super.update(deltaTime, state, frameInfo);
    }
    
    setPlaying(playing) {
        this.state.isPlaying = playing;
    }

    get isPlaying() {
        return this.state.isPlaying;
    }

    get songTitle() {
        return this.state.songTitle;
    }

    get artistName() {
        return this.state.artistName;
    }
    
    setProgress(progress) {
        this.state.progress = progress;
    }
    
    setSongInfo(title, artist) {
        this.state.songTitle = title || 'LYRIC_VISUALIZER';
        this.state.artistName = artist || 'M5_SIM_ENGINE';
    }
    
    setLyrics(lyrics) {
        this.lyricDisplay.setLyrics(lyrics);
    }
    
    getState() {
        return { ...this.state };
    }
    
    getRenderer() {
        return this.renderer;
    }
    
    getParticleSystem() {
        return this.particleSystem;
    }
    
    getSpectrumAnalyzer() {
        return this.spectrumAnalyzer;
    }
    
    getLyricDisplay() {
        return this.lyricDisplay;
    }
    
    getDecorativeElements() {
        return this.decorativeElements;
    }
    
    setConfig(config) {
        // 递归设置所有组件的配置
        this.traverse(component => {
            if (component.setConfig) {
                component.setConfig(config[component.name] || {});
            }
        });
    }
    
    reset() {
        // 递归重置所有组件
        this.traverse(component => {
            if (component.reset) {
                component.reset();
            }
        });
    }
    
    // 生命周期方法
    componentDidMount() {
        console.log('UIManager mounted');
        super.componentDidMount();
    }
    
    componentWillUnmount() {
        console.log('UIManager unmounted');
        this.stop();
        super.componentWillUnmount();
    }
    
    // 添加组件
    addComponent(component) {
        if (component instanceof Component) {
            this.add(component);
        }
    }
    
    // 移除组件
    removeComponent(component) {
        this.remove(component);
    }
    
    // 获取组件
    getComponent(name) {
        return this.findByName(name);
    }

    addFrameListener(listener) {
        if (typeof listener === 'function') {
            this.frameListeners.add(listener);
        }
    }

    removeFrameListener(listener) {
        this.frameListeners.delete(listener);
    }

    emitFrame(frameMetrics) {
        if (this.frameListeners.size === 0) return;
        this.frameListeners.forEach(listener => {
            try {
                listener(frameMetrics);
            } catch (error) {
                console.error('Frame listener error:', error);
            }
        });
    }

    getLastFrameMetrics() {
        return { ...this.lastFrameMetrics };
    }
}
