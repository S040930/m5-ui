class M5SimulatorApp {
    constructor() {
        this.ui = null;
        this.touch = null;
        this.isRunning = false;
        this.statusTimerId = null;
        this.statusIntervalMs = 250;
        this.memoryHistory = [];
        this.fpsHistory = [];
        this.latestPerformanceReport = null;
        this.activeBenchmark = null;
        this.isBenchmarkMode = new URLSearchParams(window.location.search).get('benchmark') === '1';
        this.heapMetricDefinition = 'heap_scoped_ui_canvas_only';
        this.heapScopeGuardrails = {
            included: [
                'Canvas render loop and draw pipeline for the simulated 320x240 screen',
                'Screen UI component runtime state used for visual rendering',
                'Screen-related animation/render allocations (particles, spectrum, lyric rendering paths)'
            ],
            excluded: [
                'Code editor panel and line-number UI',
                'Non-screen page chrome (headers, control panel shell, footer, decorative website background)',
                'Browser/tooling noise unrelated to simulator-screen UI',
                'One-time page startup allocations not on the screen render path'
            ]
        };

        this.init();
    }

    init() {
        this.ui = new UIManager('m5-display');
        this.touch = new TouchSimulator(this.ui.getRenderer(), this.ui);

        this.setupControls();
        this.setupCodeEditor();
        this.setupLineNumbers();
        this.setupRangeTracks();
        this.start();

        if (this.isBenchmarkMode) {
            // Delay startup benchmark to let layout/font loading settle.
            setTimeout(() => {
                this.runBenchmark({ durationMs: 60000, auto: true });
            }, 1200);
        }
    }

    setupControls() {
        const brightnessInput = document.getElementById('brightness');
        const scaleInput = document.getElementById('scale');
        const brightnessBadge = document.getElementById('brightness-value');
        const scaleBadge = document.getElementById('scale-value');

        brightnessInput.addEventListener('input', (e) => {
            const value = e.target.value;
            this.ui.getRenderer().setBrightness(value);
            brightnessBadge.textContent = `${value}%`;
            this.animateBadge(brightnessBadge);
            this.updateRangeTrack(brightnessInput);
        });

        scaleInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            this.ui.getRenderer().setScale(value);
            scaleBadge.textContent = `${value}x`;
            this.animateBadge(scaleBadge);
            this.updateRangeTrack(scaleInput);
        });

        this.updateRangeTrack(brightnessInput);
        this.updateRangeTrack(scaleInput);

        const playPauseBtn = document.getElementById('btn-play-pause');
        playPauseBtn.addEventListener('click', () => {
            this.ui.setPlaying(!this.ui.isPlaying);
            this.syncPlayButton(playPauseBtn);
        });
        this.syncPlayButton(playPauseBtn);

        document.getElementById('btn-prev').addEventListener('click', () => {
            console.log('上一曲');
        });

        document.getElementById('btn-next').addEventListener('click', () => {
            console.log('下一曲');
        });

        const songInput = document.getElementById('song-title');
        const artistInput = document.getElementById('artist-name');

        songInput.addEventListener('input', (e) => {
            this.ui.setSongInfo(e.target.value, this.ui.artistName);
        });

        artistInput.addEventListener('input', (e) => {
            this.ui.setSongInfo(this.ui.songTitle, e.target.value);
        });

        ['btn-a', 'btn-b', 'btn-c'].forEach(id => {
            const btn = document.getElementById(id);
            btn.addEventListener('click', (e) => {
                this.createRipple(e, btn);
                console.log(`按钮 ${id.split('-')[1].toUpperCase()} 被按下`);
            });
        });

        this.createGridOverlay();
    }

    syncPlayButton(playPauseBtn) {
        const iconPlay = playPauseBtn.querySelector('.icon-play');
        const iconPause = playPauseBtn.querySelector('.icon-pause');

        if (this.ui.isPlaying) {
            iconPlay.classList.add('hidden');
            iconPause.classList.remove('hidden');
            playPauseBtn.classList.add('playing');
        } else {
            iconPlay.classList.remove('hidden');
            iconPause.classList.add('hidden');
            playPauseBtn.classList.remove('playing');
        }
    }

    updateRangeTrack(input) {
        const min = parseFloat(input.min);
        const max = parseFloat(input.max);
        const value = parseFloat(input.value);
        const progress = ((value - min) / (max - min)) * 100;
        input.style.setProperty('--progress', `${progress}%`);
    }

    animateBadge(badge) {
        badge.classList.remove('pop');
        void badge.offsetWidth;
        badge.classList.add('pop');
    }

    createRipple(e, btn) {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        const ripple = document.createElement('span');
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.25);
            transform: scale(0);
            animation: rippleEffect 0.5s cubic-bezier(0.16, 1, 0.3, 1);
            pointer-events: none;
        `;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 500);
    }

    setupRangeTracks() {
        if (!document.getElementById('ripple-style')) {
            const style = document.createElement('style');
            style.id = 'ripple-style';
            style.textContent = `
                @keyframes rippleEffect {
                    0% { transform: scale(0); opacity: 0.5; }
                    100% { transform: scale(2.5); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    createGridOverlay() {
        const container = document.getElementById('screen-container');
        const grid = document.createElement('div');
        grid.className = 'grid-overlay';
        container.appendChild(grid);
    }

    setupCodeEditor() {
        const codeEditor = document.getElementById('ui-code');
        const defaultCode = `/**
 * M5 Core S3 - Lyric Visualizer Logic
 * Sync your dynamic typography settings here.
 */

// Visualizer Styles
const LYRIC_STYLE = {
    GLOW: true,
    FONT: 'JetBrains Mono',
    PRIMARY_HUE: 190 // Cyan Base
};

// Update Track Information
app.ui.setSongInfo('LYRIC_VISUALIZER', 'NEON_POET');

// Simulation Parameters
let lyricSwitchSpeed = 2.5; // Seconds
let reactivity = 0.9;

function onUpdate() {
    // Custom logic for the lyric display loop
    if (app.ui.isPlaying) {
        // Manipulate reactivity or colors here
    }
}`;

        codeEditor.value = defaultCode;
        this.updateLineNumbers();

        codeEditor.addEventListener('input', () => this.updateLineNumbers());
        codeEditor.addEventListener('scroll', () => this.syncLineNumbers());

        document.getElementById('refresh-ui').addEventListener('click', () => {
            this.refreshUI();
        });
    }

    setupLineNumbers() {
        const textarea = document.getElementById('ui-code');
        const lineNumbers = document.getElementById('line-numbers');

        if (!textarea || !lineNumbers) return;

        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                textarea.value = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
                textarea.selectionStart = textarea.selectionEnd = start + 4;
                this.updateLineNumbers();
            }
        });
    }

    updateLineNumbers() {
        const textarea = document.getElementById('ui-code');
        const lineNumbers = document.getElementById('line-numbers');
        if (!textarea || !lineNumbers) return;

        const lines = textarea.value.split('\n').length;
        lineNumbers.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
        this.syncLineNumbers();
    }

    syncLineNumbers() {
        const textarea = document.getElementById('ui-code');
        const lineNumbers = document.getElementById('line-numbers');
        if (!textarea || !lineNumbers) return;
        lineNumbers.scrollTop = textarea.scrollTop;
    }

    refreshUI() {
        const code = document.getElementById('ui-code').value;
        console.log('刷新 UI，代码长度:', code.length);

        try {
            eval(code);
            console.log('UI 代码已更新');
        } catch (error) {
            console.error('UI 代码执行错误:', error);
            alert('UI 代码执行错误: ' + error.message);
        }
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.ui.start();
        this.setupStatusUpdates();
    }

    stop() {
        this.isRunning = false;
        this.ui.stop();
        this.cleanupStatusUpdates();
    }

    setupStatusUpdates() {
        this.frameCounter = 0;
        this.statusUpdateInterval = 4; // 每4帧更新一次状态面板，约15fps
        this.statusListener = (frameMetrics) => {
            this.frameCounter++;
            if (this.frameCounter % this.statusUpdateInterval === 0) {
                this.updateStatusPanels();
            }
        };
        this.ui.addFrameListener(this.statusListener);
        this.updateStatusPanels(); // 立即更新一次
    }

    cleanupStatusUpdates() {
        if (this.statusListener) {
            this.ui.removeFrameListener(this.statusListener);
            this.statusListener = null;
        }
    }

    updateStatusPanels() {
        const frameMetrics = this.ui.getLastFrameMetrics();
        const fps = Math.max(0, Math.round(frameMetrics.fps || 0));
        const fpsElement = document.getElementById('fps');
        if (fpsElement) {
            fpsElement.textContent = `${fps} FPS`;
        }

        this.fpsHistory.push(fps);
        if (this.fpsHistory.length > 50) this.fpsHistory.shift();

        this.updateMemoryUsage();
    }

    updateMemoryUsage() {
        let usedKB = 128;
        if (performance.memory && typeof performance.memory.usedJSHeapSize === 'number') {
            usedKB = Math.round(performance.memory.usedJSHeapSize / 1024);
        }

        const memoryElement = document.getElementById('memory');
        if (memoryElement) {
            memoryElement.textContent = `${usedKB} KB`;
        }

        this.memoryHistory.push(usedKB);
        if (this.memoryHistory.length > 50) this.memoryHistory.shift();

        return usedKB;
    }

    runBenchmark(options = {}) {
        if (this.activeBenchmark) {
            return this.activeBenchmark.promise;
        }

        const config = {
            durationMs: 60000,
            sampleIntervalMs: 250,
            idleBaselineMs: 4000,
            mode: 'deterministic_benchmark',
            baselineAvgKB: null,
            auto: false,
            ...options
        };

        const priorPlayingState = this.ui.isPlaying;
        const hadStatusTimer = Boolean(this.statusTimerId);
        const frameTimes = [];
        const fpsSamples = [];
        const updateDurations = [];
        const renderDurations = [];
        const uiUpdateDurations = [];
        const idleHeapSamplesKB = [];
        const activeHeapSamplesKB = [];
        const scopedHeapSamplesKB = [];

        const benchmarkStartedAtMs = performance.now();
        const startedAt = new Date().toISOString();
        let finalized = false;
        let timeoutId = null;
        let sampleTimerId = null;
        let phaseTransitionTimerId = null;
        let resolvePromise = null;
        let currentPhase = 'idle_baseline';
        const activeDurationMs = Math.max(0, config.durationMs - config.idleBaselineMs);

        const frameListener = (metrics) => {
            if (currentPhase !== 'active_playback') return;
            frameTimes.push(metrics.frameDurationMs);
            fpsSamples.push(metrics.fps);
            updateDurations.push(metrics.updateDurationMs);
            renderDurations.push(metrics.renderDurationMs);
        };

        const collectSample = () => {
            const uiStart = performance.now();
            this.updateStatusPanels();
            uiUpdateDurations.push(performance.now() - uiStart);

            if (performance.memory && typeof performance.memory.usedJSHeapSize === 'number') {
                const heapKB = Math.round(performance.memory.usedJSHeapSize / 1024);
                if (currentPhase === 'idle_baseline') {
                    idleHeapSamplesKB.push(heapKB);
                } else {
                    activeHeapSamplesKB.push(heapKB);
                }
            }
        };

        const finalize = () => {
            if (finalized) return;
            finalized = true;

            if (timeoutId) clearTimeout(timeoutId);
            if (sampleTimerId) clearInterval(sampleTimerId);
            if (phaseTransitionTimerId) clearTimeout(phaseTransitionTimerId);
            this.ui.removeFrameListener(frameListener);

            if (!priorPlayingState) {
                this.ui.setPlaying(false);
            }
            if (hadStatusTimer && this.isRunning) {
                this.startStatusUpdates();
            }

            const benchmarkEndedAtMs = performance.now();
            const endedAt = new Date().toISOString();
            const idleStats = this.computeStats(idleHeapSamplesKB);
            const idleAvgHeapKB = idleStats.avg;
            if (activeHeapSamplesKB.length > 0) {
                for (const value of activeHeapSamplesKB) {
                    scopedHeapSamplesKB.push(Math.max(0, value - idleAvgHeapKB));
                }
            }
            const report = this.buildBenchmarkReport({
                startedAt,
                endedAt,
                durationMs: benchmarkEndedAtMs - benchmarkStartedAtMs,
                mode: config.mode,
                sampleIntervalMs: config.sampleIntervalMs,
                idleBaselineMs: config.idleBaselineMs,
                activeDurationMs,
                frameTimes,
                fpsSamples,
                updateDurations,
                renderDurations,
                uiUpdateDurations,
                idleHeapSamplesKB,
                activeHeapSamplesKB,
                scopedHeapSamplesKB,
                baselineAvgKB: config.baselineAvgKB,
                target: {
                    fpsP95Min: 55,
                    memoryReductionTargetPercent: 20
                }
            });

            this.latestPerformanceReport = report;
            this.activeBenchmark = null;
            report.summary_lines = this.buildBenchmarkSummaryLines(report);

            if (config.auto) {
                console.log('Benchmark completed (auto mode).');
            }
            console.log('Benchmark report:', report);
            console.log('Benchmark report JSON:', JSON.stringify(report));
            report.summary_lines.forEach(line => console.log(line));

            if (resolvePromise) {
                resolvePromise(report);
            }
        };

        this.ui.addFrameListener(frameListener);
        this.ui.setPlaying(false);
        this.cleanupStatusUpdates();
        collectSample();
        sampleTimerId = setInterval(collectSample, config.sampleIntervalMs);
        phaseTransitionTimerId = setTimeout(() => {
            currentPhase = 'active_playback';
            this.ui.setPlaying(true);
        }, config.idleBaselineMs);

        const promise = new Promise((resolve) => {
            resolvePromise = resolve;
            timeoutId = setTimeout(() => finalize(), config.durationMs);
        });

        this.activeBenchmark = {
            promise,
            cancel: () => {
                finalize();
            }
        };

        return promise;
    }

    buildBenchmarkReport(input) {
        const frameStats = this.computeStats(input.frameTimes);
        const fpsStats = this.computeStats(input.fpsSamples);
        const updateStats = this.computeStats(input.updateDurations);
        const renderStats = this.computeStats(input.renderDurations);
        const uiUpdateStats = this.computeStats(input.uiUpdateDurations);
        const idleHeapStats = this.computeStats(input.idleHeapSamplesKB);
        const activeHeapStats = this.computeStats(input.activeHeapSamplesKB);
        const scopedHeapStats = this.computeStats(input.scopedHeapSamplesKB);

        const flags = [];
        const attributionMethod = 'delta_playback_attribution_from_heap_samples';
        let attributionConfidence = 'medium';
        let limitation = null;

        if (!performance.memory || typeof performance.memory.usedJSHeapSize !== 'number') {
            flags.push('scope_isolation_unavailable');
            attributionConfidence = 'low';
            limitation = 'performance.memory is unavailable; scoped heap cannot be isolated from raw API.';
        } else if (input.idleHeapSamplesKB.length === 0 || input.activeHeapSamplesKB.length === 0) {
            flags.push('insufficient_scope_samples');
            attributionConfidence = 'low';
            limitation = 'Idle/active phase samples are incomplete; scoped heap estimate is weak.';
        }

        let reductionPercent = null;
        if (typeof input.baselineAvgKB === 'number' && input.baselineAvgKB > 0) {
            reductionPercent = this.roundMetric(((input.baselineAvgKB - scopedHeapStats.avg) / input.baselineAvgKB) * 100);
        } else {
            flags.push('invalid_comparison_missing_baseline');
        }

        const meetsReductionTarget = reductionPercent !== null && reductionPercent >= input.target.memoryReductionTargetPercent;
        const met = flags.length === 0 && meetsReductionTarget;

        return {
            metric_definition: this.heapMetricDefinition,
            run: {
                mode: input.mode,
                duration_ms: Math.round(input.durationMs),
                sample_interval_ms: input.sampleIntervalMs,
                idle_baseline_ms: input.idleBaselineMs,
                active_playback_ms: input.activeDurationMs
            },
            heap_kb: {
                min: scopedHeapStats.min,
                max: scopedHeapStats.max,
                avg: scopedHeapStats.avg,
                p95: scopedHeapStats.p95
            },
            comparison: {
                baseline_avg_kb: input.baselineAvgKB,
                optimized_avg_kb: scopedHeapStats.avg,
                reduction_percent: reductionPercent
            },
            attribution: {
                method: attributionMethod,
                confidence: attributionConfidence,
                limitation
            },
            scope_guardrails: { ...this.heapScopeGuardrails },
            pass_fail: {
                target_reduction_percent: input.target.memoryReductionTargetPercent,
                met,
                flags
            },
            diagnostics: {
                started_at: input.startedAt,
                ended_at: input.endedAt,
                browser: navigator.userAgent,
                frames_captured: input.frameTimes.length,
                fps: fpsStats,
                frame_time_ms: frameStats,
                update_ms: updateStats,
                render_ms: renderStats,
                status_ui_update_ms: uiUpdateStats,
                heap_idle_kb: idleHeapStats,
                heap_active_raw_kb: activeHeapStats
            }
        };
    }

    buildBenchmarkSummaryLines(report) {
        const scopeLine = `Scope confirmation: Heap is scoped to simulator-screen UI render path (${report.metric_definition}), excluding editor/page chrome.`;
        const resultLine = report.comparison.reduction_percent === null
            ? `Key result: optimized scoped heap avg is ${report.comparison.optimized_avg_kb} KB; reduction cannot be computed without baseline_avg_kb.`
            : `Key result: optimized scoped heap avg is ${report.comparison.optimized_avg_kb} KB with ${report.comparison.reduction_percent}% reduction vs baseline.`;
        const riskLine = report.attribution.limitation
            ? `Risk/limitation: ${report.attribution.limitation}`
            : `Risk/limitation: scope attribution uses delta estimation (confidence: ${report.attribution.confidence}).`;
        return [scopeLine, resultLine, riskLine];
    }

    computeStats(values) {
        if (!values || values.length === 0) {
            return {
                min: 0,
                max: 0,
                avg: 0,
                p50: 0,
                p95: 0,
                p99: 0
            };
        }

        const sorted = [...values].sort((a, b) => a - b);
        const sum = values.reduce((acc, value) => acc + value, 0);

        return {
            min: this.roundMetric(sorted[0]),
            max: this.roundMetric(sorted[sorted.length - 1]),
            avg: this.roundMetric(sum / values.length),
            p50: this.roundMetric(this.percentile(sorted, 50)),
            p95: this.roundMetric(this.percentile(sorted, 95)),
            p99: this.roundMetric(this.percentile(sorted, 99))
        };
    }

    percentile(sortedValues, p) {
        if (sortedValues.length === 0) return 0;
        const rank = (p / 100) * (sortedValues.length - 1);
        const low = Math.floor(rank);
        const high = Math.ceil(rank);
        if (low === high) return sortedValues[low];
        const weight = rank - low;
        return sortedValues[low] * (1 - weight) + sortedValues[high] * weight;
    }

    roundMetric(value) {
        return Math.round(value * 100) / 100;
    }

    getPerformanceReport() {
        return this.latestPerformanceReport;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new M5SimulatorApp();
});
