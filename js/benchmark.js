/**
 * 内存基准测试脚本
 * 用于记录系统的内存使用情况，建立基准测试环境
 */
class MemoryBenchmark {
    constructor() {
        this.startTime = null;
        this.endTime = null;
        this.memorySamples = [];
        this.fpsSamples = [];
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
    }

    start() {
        this.startTime = performance.now();
        this.memorySamples = [];
        this.fpsSamples = [];
        this.frameCount = 0;
        this.lastFrameTime = performance.now();
        this.startSampling();
    }

    startSampling() {
        this.samplingInterval = setInterval(() => {
            this.sampleMemory();
            this.sampleFPS();
        }, 1000);
    }

    sampleMemory() {
        if (performance.memory && typeof performance.memory.usedJSHeapSize === 'number') {
            const usedKB = Math.round(performance.memory.usedJSHeapSize / 1024);
            const totalKB = Math.round(performance.memory.totalJSHeapSize / 1024);
            const timestamp = performance.now() - this.startTime;
            
            this.memorySamples.push({
                timestamp,
                usedKB,
                totalKB,
                percentage: Math.round((usedKB / totalKB) * 100)
            });
            
            console.log(`Memory: ${usedKB} KB / ${totalKB} KB (${Math.round((usedKB / totalKB) * 100)}%)`);
        }
    }

    sampleFPS() {
        const currentTime = performance.now();
        const deltaTime = currentTime - this.lastFrameTime;
        const fps = 1000 / deltaTime;
        this.lastFrameTime = currentTime;
        
        this.fpsSamples.push({
            timestamp: performance.now() - this.startTime,
            fps
        });
        
        console.log(`FPS: ${Math.round(fps)}`);
    }

    stop() {
        clearInterval(this.samplingInterval);
        this.endTime = performance.now();
        this.generateReport();
    }

    generateReport() {
        if (this.memorySamples.length === 0) {
            console.log('No memory samples collected');
            return;
        }

        const memoryStats = this.calculateStats(this.memorySamples.map(s => s.usedKB));
        const fpsStats = this.calculateStats(this.fpsSamples.map(s => s.fps));

        console.log('=== Memory Benchmark Report ===');
        console.log(`Duration: ${Math.round(this.endTime - this.startTime)} ms`);
        console.log('Memory Usage:');
        console.log(`  Min: ${memoryStats.min} KB`);
        console.log(`  Max: ${memoryStats.max} KB`);
        console.log(`  Avg: ${Math.round(memoryStats.avg)} KB`);
        console.log(`  P95: ${Math.round(memoryStats.p95)} KB`);
        console.log('FPS:');
        console.log(`  Min: ${Math.round(fpsStats.min)}`);
        console.log(`  Max: ${Math.round(fpsStats.max)}`);
        console.log(`  Avg: ${Math.round(fpsStats.avg)}`);
        console.log(`  P95: ${Math.round(fpsStats.p95)}`);
        console.log('==============================');

        // 保存报告到本地存储
        const report = {
            timestamp: new Date().toISOString(),
            duration: Math.round(this.endTime - this.startTime),
            memory: memoryStats,
            fps: fpsStats,
            samples: {
                memory: this.memorySamples,
                fps: this.fpsSamples
            }
        };

        localStorage.setItem('memoryBenchmarkReport', JSON.stringify(report));
        console.log('Report saved to localStorage');
    }

    calculateStats(values) {
        if (values.length === 0) {
            return {
                min: 0,
                max: 0,
                avg: 0,
                p95: 0
            };
        }

        const sorted = [...values].sort((a, b) => a - b);
        const sum = values.reduce((acc, val) => acc + val, 0);
        const len = values.length;

        return {
            min: sorted[0],
            max: sorted[len - 1],
            avg: sum / len,
            p95: sorted[Math.floor(len * 0.95)]
        };
    }
}

// 导出到全局作用域
window.MemoryBenchmark = MemoryBenchmark;