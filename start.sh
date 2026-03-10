#!/bin/bash

# Ding Label Markdown 一站式启动脚本 (Unix/Linux/macOS)
# 自动检测环境，安装依赖并启动应用

set -e

echo "====================================="
echo "  Ding Label Markdown 开发环境启动"
echo "====================================="
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检测Node.js是否安装
check_node() {
    if command -v node >/dev/null 2>&1; then
        NODE_VERSION=$(node -v | sed 's/v//')
        echo -e "${GREEN}✓ Node.js 已安装，版本: $NODE_VERSION${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠ Node.js 未检测到，正在尝试安装...${NC}"
        return 1
    fi
}

# 安装Node.js (根据不同系统)
install_node() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS - 使用Homebrew
        if command -v brew >/dev/null 2>&1; then
            echo "正在通过Homebrew安装Node.js..."
            brew install node
        else
            echo -e "${RED}✗ Homebrew 未安装，请先安装 Homebrew: https://brew.sh/${NC}"
            echo "或者手动安装 Node.js: https://nodejs.org/"
            exit 1
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux - 尝试使用apt或yum
        if command -v apt-get >/dev/null 2>&1; then
            echo "正在通过apt安装Node.js..."
            sudo apt-get update
            sudo apt-get install -y nodejs npm
        elif command -v yum >/dev/null 2>&1; then
            echo "正在通过yum安装Node.js..."
            sudo yum install -y nodejs
        else
            echo -e "${RED}✗ 无法自动安装Node.js，请手动安装: https://nodejs.org/${NC}"
            exit 1
        fi
    else
        echo -e "${RED}✗ 不支持的操作系统，请手动安装 Node.js: https://nodejs.org/${NC}"
        exit 1
    fi
}

# 检测npm是否可用
check_npm() {
    if command -v npm >/dev/null 2>&1; then
        NPM_VERSION=$(npm -v)
        echo -e "${GREEN}✓ npm 已安装，版本: $NPM_VERSION${NC}"
        return 0
    else
        echo -e "${RED}✗ npm 不可用，请检查 Node.js 安装${NC}"
        exit 1
    fi
}

# 进入项目目录
cd "$(dirname "$0")/frontend-desktop" || exit 1

# 检测并安装依赖
install_dependencies() {
    if [ ! -d "node_modules" ]; then
        echo ""
        echo -e "${YELLOW}📦 正在安装项目依赖...${NC}"
        npm install
        echo -e "${GREEN}✓ 依赖安装完成${NC}"
    else
        echo -e "${GREEN}✓ 依赖已存在，跳过安装${NC}"
    fi
}

# 启动应用
start_application() {
    echo ""
    echo -e "${GREEN}🚀 正在启动开发环境...${NC}"
    echo "这可能需要几分钟，请耐心等待..."
    echo ""
    npm run electron-dev
}

# 主流程
main() {
    echo "🔍 正在检测开发环境..."
    echo ""
    
    if ! check_node; then
        install_node
    fi
    
    check_npm
    install_dependencies
    start_application
}

# 捕获中断信号
trap 'echo -e "\n${YELLOW}⚠ 应用已停止${NC}"; exit 0' INT

# 运行主流程
main
