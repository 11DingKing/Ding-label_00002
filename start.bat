@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: Ding Label Markdown 一站式启动脚本 (Windows)
:: 自动检测环境，安装依赖并启动应用

echo =====================================
echo  Ding Label Markdown 开发环境启动
echo =====================================
echo.

:: 检测Node.js是否安装
echo 🔍 正在检测开发环境...
echo.

node --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "delims=" %%i in ('node --version') do set NODE_VER=%%i
    echo ✓ Node.js 已安装，版本: !NODE_VER!
) else (
    echo ⚠ Node.js 未检测到
    echo.
    echo 正在尝试自动安装 Node.js...
    echo 请等待下载完成后按照提示进行安装
    echo.
    
    :: 尝试使用winget安装（Windows 11及以上自带）
    winget --version >nul 2>&1
    if %errorlevel% equ 0 (
        echo 正在通过 Winget 安装 Node.js...
        winget install OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements
    ) else (
        echo ✗ 无法自动安装 Node.js
        echo 请手动下载安装 Node.js: https://nodejs.org/
        echo 安装完成后重新运行此脚本
        pause
        exit /b 1
    )
    
    :: 刷新环境变量
    call "%ProgramFiles%\nodejs\nodevars.bat" >nul 2>&1
)

:: 检测npm是否可用
npm --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "delims=" %%i in ('npm --version') do set NPM_VER=%%i
    echo ✓ npm 已安装，版本: !NPM_VER!
) else (
    echo ✗ npm 不可用，请检查 Node.js 安装
    pause
    exit /b 1
)

:: 进入项目目录
cd /d "%~dp0frontend-desktop"

:: 检测并安装依赖
if not exist "node_modules" (
    echo.
    echo 📦 正在安装项目依赖...
    npm install
    if %errorlevel% equ 0 (
        echo ✓ 依赖安装完成
    ) else (
        echo ✗ 依赖安装失败
        pause
        exit /b 1
    )
) else (
    echo ✓ 依赖已存在，跳过安装
)

:: 启动应用
echo.
echo 🚀 正在启动开发环境...
echo 这可能需要几分钟，请耐心等待...
echo.

npm run electron-dev

if %errorlevel% neq 0 (
    echo.
    echo ⚠ 应用已停止
    pause
)

endlocal
