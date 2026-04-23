/**
 * CanvasRenderer - 基础渲染器，处理Canvas操作
 * 负责管理Canvas元素和上下文，提供基础绘制方法，优化渲染性能
 */
class CanvasRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = 320;
        this.height = 240;
        this.scale = 1;
        this.brightness = 100;
        
        // 性能优化：预计算常用值
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
        
        // 批处理绘制
        this.isBatching = false;
        this.batchDepth = 0;
        
        this.init();
    }
    
    init() {
        this.ctx.imageSmoothingEnabled = false;
        this.clear();
        this.setupCanvas();
    }
    
    setupCanvas() {
        // 设置Canvas的实际像素尺寸
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        // 设置CSS显示尺寸
        this.canvas.style.width = `${this.width * this.scale}px`;
        this.canvas.style.height = `${this.height * this.scale}px`;
        
        // 重置上下文状态
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(this.scale, this.scale);
    }
    
    setScale(scale) {
        this.scale = scale;
        this.setupCanvas();
    }
    
    setBrightness(brightness) {
        this.brightness = brightness;
        this.canvas.style.filter = `brightness(${brightness / 100})`;
    }
    
    getScale() {
        return this.scale;
    }
    
    getBrightness() {
        return this.brightness;
    }
    
    clear() {
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
    
    // 开始批处理
    beginBatch() {
        this.batchDepth += 1;
        if (this.batchDepth === 1) {
            this.isBatching = true;
            this.save();
        }
    }
    
    // 结束批处理并执行
    endBatch() {
        if (this.batchDepth === 0) return;
        this.batchDepth -= 1;
        if (this.batchDepth === 0) {
            this.isBatching = false;
            this.restore();
        }
    }
    
    drawPixel(x, y, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, 1, 1);
    }
    
    drawRect(x, y, width, height, color, filled = true) {
        this.ctx.fillStyle = color;
        this.ctx.strokeStyle = color;
        
        if (filled) {
            this.ctx.fillRect(x, y, width, height);
        } else {
            this.ctx.strokeRect(x, y, width, height);
        }
    }
    
    drawCircle(x, y, radius, color, filled = true) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.strokeStyle = color;
        
        if (filled) {
            this.ctx.fill();
        } else {
            this.ctx.stroke();
        }
    }
    
    drawLine(x1, y1, x2, y2, color, width = 1) {
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.stroke();
    }
    
    drawText(text, x, y, color, fontSize = 14, align = 'left', font = '"JetBrains Mono", monospace') {
        this.ctx.font = `${fontSize}px ${font}`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(text, x, y);
    }
    
    drawGradientRect(x, y, width, height, colorStops) {
        const gradient = this.ctx.createLinearGradient(x, y, x, y + height);
        colorStops.forEach(stop => {
            gradient.addColorStop(stop.position, stop.color);
        });
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, width, height);
    }
    
    drawRoundedRect(x, y, width, height, radius, color, filled = true) {
        this.ctx.beginPath();
        if (typeof this.ctx.roundRect === 'function') {
            this.ctx.roundRect(x, y, width, height, radius);
        } else {
            // 兼容旧浏览器
            this.ctx.moveTo(x + radius, y);
            this.ctx.arcTo(x + width, y, x + width, y + height, radius);
            this.ctx.arcTo(x + width, y + height, x, y + height, radius);
            this.ctx.arcTo(x, y + height, x, y, radius);
            this.ctx.arcTo(x, y, x + width, y, radius);
        }
        this.ctx.closePath();
        
        if (filled) {
            this.ctx.fillStyle = color;
            this.ctx.fill();
        } else {
            this.ctx.strokeStyle = color;
            this.ctx.stroke();
        }
    }
    
    // 创建线性渐变
    createLinearGradient(x1, y1, x2, y2, colors) {
        const gradient = this.ctx.createLinearGradient(x1, y1, x2, y2);
        colors.forEach((color, index) => {
            gradient.addColorStop(index / (colors.length - 1), color);
        });
        return gradient;
    }
    
    // 创建径向渐变
    createRadialGradient(x1, y1, r1, x2, y2, r2, colors) {
        const gradient = this.ctx.createRadialGradient(x1, y1, r1, x2, y2, r2);
        colors.forEach((color, index) => {
            gradient.addColorStop(index / (colors.length - 1), color);
        });
        return gradient;
    }
    
    // 绘制路径
    drawPath(points, color, fill = true) {
        if (points.length < 2) return;

        this.ctx.strokeStyle = color;
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(points[0].x, points[0].y);
        
        for (let i = 1; i < points.length; i++) {
            this.ctx.lineTo(points[i].x, points[i].y);
        }
        
        this.ctx.closePath();
        
        if (fill) {
            this.ctx.fill();
        } else {
            this.ctx.stroke();
        }
    }
    
    // 绘制图像
    drawImage(image, x, y, width, height) {
        this.ctx.drawImage(image, x, y, width, height);
    }

    createOffscreenCanvas(width = this.width, height = this.height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        return canvas;
    }
    
    // 设置全局透明度
    setGlobalAlpha(alpha) {
        this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    }
    
    // 重置全局透明度
    resetGlobalAlpha() {
        this.ctx.globalAlpha = 1;
    }
    
    // 绘制网格
    drawGrid(size, color = 'rgba(255, 255, 255, 0.1)') {
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 0.5;
        
        // 绘制垂直线
        for (let x = 0; x <= this.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        
        // 绘制水平线
        for (let y = 0; y <= this.height; y += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }
    
    // 绘制背景
    drawBackground(colors) {
        if (Array.isArray(colors) && colors.length > 1) {
            const gradient = this.createLinearGradient(0, 0, this.width, this.height, colors);
            this.drawRect(0, 0, this.width, this.height, gradient);
        } else if (colors) {
            this.drawRect(0, 0, this.width, this.height, colors);
        }
    }
    
    save() {
        this.ctx.save();
    }
    
    restore() {
        this.ctx.restore();
    }
    
    setGlobalCompositeOperation(operation) {
        this.ctx.globalCompositeOperation = operation;
    }
    
    getCanvasCoordinates(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((clientX - rect.left) / this.scale);
        const y = Math.floor((clientY - rect.top) / this.scale);
        
        return {
            x: Math.max(0, Math.min(this.width - 1, x)),
            y: Math.max(0, Math.min(this.height - 1, y))
        };
    }
    
    getContext() {
        return this.ctx;
    }
    
    getCanvas() {
        return this.canvas;
    }
    
    getDimensions() {
        return {
            width: this.width,
            height: this.height,
            centerX: this.centerX,
            centerY: this.centerY
        };
    }
}

window.CanvasRenderer = CanvasRenderer;
