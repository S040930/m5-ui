class TouchSimulator {
    constructor(display, ui) {
        this.display = display;
        this.ui = ui;
        this.isTouching = false;
        this.touchX = 0;
        this.touchY = 0;
        this.touchStartTime = 0;
        this.lastTapTime = 0;

        this.setupEventListeners();
    }

    setupEventListeners() {
        const overlay = document.getElementById('touch-overlay');

        overlay.addEventListener('mousedown', (e) => this.handleTouchStart(e));
        overlay.addEventListener('mousemove', (e) => this.handleTouchMove(e));
        overlay.addEventListener('mouseup', (e) => this.handleTouchEnd(e));
        overlay.addEventListener('mouseleave', (e) => this.handleTouchEnd(e));

        overlay.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.handleTouchStart(touch);
        });

        overlay.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.handleTouchMove(touch);
        });

        overlay.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.handleTouchEnd(e);
        });
    }

    handleTouchStart(e) {
        const coords = this.display.getCanvasCoordinates(e.clientX, e.clientY);
        this.isTouching = true;
        this.touchX = coords.x;
        this.touchY = coords.y;
        this.touchStartTime = Date.now();

        this.updateTouchStatus(`触摸: (${coords.x}, ${coords.y})`);
        this.handleButtonTouch(coords.x, coords.y);
        this.createTouchFeedback(e.clientX, e.clientY);
    }

    handleTouchMove(e) {
        if (!this.isTouching) return;

        const coords = this.display.getCanvasCoordinates(e.clientX, e.clientY);
        this.touchX = coords.x;
        this.touchY = coords.y;

        this.updateTouchStatus(`移动: (${coords.x}, ${coords.y})`);
    }

    handleTouchEnd(e) {
        if (!this.isTouching) return;

        const touchDuration = Date.now() - this.touchStartTime;
        const currentTime = Date.now();

        if (currentTime - this.lastTapTime < 300) {
            console.log('双击检测');
        }

        this.lastTapTime = currentTime;
        this.isTouching = false;
        this.updateTouchStatus('未触摸');
    }

    createTouchFeedback(clientX, clientY) {
        const container = document.getElementById('screen-container');
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            left: ${x}px;
            top: ${y}px;
            width: 20px;
            height: 20px;
            margin-left: -10px;
            margin-top: -10px;
            border-radius: 50%;
            background: rgba(255, 184, 0, 0.4);
            box-shadow: 0 0 20px rgba(255, 184, 0, 0.3);
            pointer-events: none;
            z-index: 20;
            animation: touchRipple 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        `;
        container.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }

    handleButtonTouch(x, y) {
        const buttonY = 195;
        const centerX = 160;
        const buttonSize = 30;
        const playButtonSize = 38;
        const buttonSpacing = 70;

        const leftX = centerX - buttonSpacing;
        const centerX_btn = centerX;
        const rightX = centerX + buttonSpacing;

        // 检测上一曲按钮
        if (this.isPointInCircle(x, y, leftX, buttonY + buttonSize/2, buttonSize/2)) {
            console.log('上一曲按钮被触摸');
            this.simulateButtonPress('prev');
        }
        // 检测播放/暂停按钮
        else if (this.isPointInCircle(x, y, centerX_btn, buttonY + playButtonSize/2 - (playButtonSize - buttonSize)/2, playButtonSize/2)) {
            console.log('播放/暂停按钮被触摸');
            this.ui.setPlaying(!this.ui.isPlaying);
            this.simulateButtonPress('play');
        }
        // 检测下一曲按钮
        else if (this.isPointInCircle(x, y, rightX, buttonY + buttonSize/2, buttonSize/2)) {
            console.log('下一曲按钮被触摸');
            this.simulateButtonPress('next');
        }
    }

    isPointInCircle(px, py, cx, cy, radius) {
        const dx = px - cx;
        const dy = py - cy;
        return (dx * dx + dy * dy) <= (radius * radius);
    }

    simulateButtonPress(buttonType) {
        console.log(`按钮 ${buttonType} 被按下`);
    }

    updateTouchStatus(status) {
        const el = document.getElementById('touch-status');
        if (el) el.textContent = status;
    }

    getTouchCoordinates() {
        return {
            x: this.touchX,
            y: this.touchY,
            isTouching: this.isTouching
        };
    }
}

window.Touch