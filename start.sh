#!/bin/bash

echo "==================================="
echo "  M5 Core S3 屏幕模拟器"
echo "==================================="
echo ""

# 检查是否在正确的目录
if [ ! -f "index.html" ]; then
    echo "❌ 错误：请在 m5cores3-simulator 目录中运行此脚本"
    exit 1
fi

echo "🚀 启动本地服务器..."
echo ""

# 尝试使用 Python 3
if command -v python3 &> /dev/null; then
    echo "📍 服务器地址: http://localhost:8000"
    echo "💡 按 Ctrl+C 停止服务器"
    echo ""
    python3 -m http.server 8000
# 尝试使用 Python 2
elif command -v python &> /dev/null; then
    echo "📍 服务器地址: http://localhost:8000"
    echo "💡 按 Ctrl+C 停止服务器"
    echo ""
    python -m SimpleHTTPServer 8000
else
    echo "❌ 错误：未找到 Python"
    echo "请安装 Python 或直接在浏览器中打开 index.html"
    exit 1
fi
