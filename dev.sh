#!/bin/bash

# Markdown Desktop App 开发环境启动脚本
# 支持 macOS 和 Linux

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_node() {
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node -v | sed 's/v//')
        NODE_MAJOR=$(echo $NODE_VERSION | cut -d. -f1)
        if [ $NODE_MAJOR -ge 18 ]; then
            info "Node.js 已安装，版本: $NODE_VERSION"
            return 0
        else
            warn "Node.js 版本过低 ($NODE_VERSION)，需要 18.x 或更高版本"
            return 1
        fi
    else
        warn "Node.js 未安装"
        return 1
    fi
}

install_node() {
    info "正在安装 Node.js..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        if command -v brew &> /dev/null; then
            brew install node
        else
            info "正在安装 Homebrew..."
            /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
            brew install node
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if command -v apt-get &> /dev/null; then
            curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
            sudo apt-get install -y nodejs
        elif command -v yum &> /dev/null; then
            curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
            sudo yum install -y nodejs
        else
            error "不支持的 Linux 发行版，请手动安装 Node.js 18.x 或更高版本"
            exit 1
        fi
    else
        error "不支持的操作系统，请手动安装 Node.js 18.x 或更高版本"
        exit 1
    fi
}

check_npm() {
    if command -v npm &> /dev/null; then
        info "npm 已安装，版本: $(npm -v)"
        return 0
    else
        warn "npm 未安装"
        return 1
    fi
}

install_dependencies() {
    if [ ! -d "node_modules" ]; then
        info "正在安装项目依赖..."
        npm install
    else
        info "依赖已安装，跳过安装步骤"
    fi
}

start_dev() {
    info "启动开发环境..."
    npm run electron:dev
}

main() {
    info "========================================"
    info "Markdown Desktop App 开发环境启动脚本"
    info "========================================"
    
    cd "$(dirname "$0")"
    
    if ! check_node; then
        install_node
    fi
    
    if ! check_npm; then
        error "npm 安装失败，请手动检查"
        exit 1
    fi
    
    install_dependencies
    start_dev
}

main "$@"
