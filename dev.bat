@echo off
setlocal enabledelayedexpansion

REM Markdown Desktop App 开发环境启动脚本
REM 支持 Windows

set "RED=[31m"
set "GREEN=[32m"
set "YELLOW=[33m"
set "NC=[0m"

echo ========================================
echo Markdown Desktop App 开发环境启动脚本
echo ========================================

cd /d "%~dp0"

call :check_node
if errorlevel 1 (
    call :install_node
)

call :check_npm
if errorlevel 1 (
    echo ERROR: npm 安装失败，请手动检查
    pause
    exit /b 1
)

call :install_dependencies
call :start_dev

pause
exit /b 0

:check_node
node --version >nul 2>&1
if errorlevel 1 (
    echo WARN: Node.js 未安装
    exit /b 1
)

for /f "tokens=1 delims=v." %%a in ('node --version') do set "NODE_MAJOR=%%a"
if !NODE_MAJOR! lss 18 (
    echo WARN: Node.js 版本过低，需要 18.x 或更高版本
    exit /b 1
)

for /f "tokens=*" %%a in ('node --version') do echo INFO: Node.js 已安装，版本: %%a
exit /b 0

:install_node
echo INFO: 正在安装 Node.js...
where winget >nul 2>&1
if errorlevel 1 (
    echo ERROR: 未找到 winget 包管理器，请手动安装 Node.js 18.x 或更高版本
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

winget install OpenJS.NodeJS.LTS --silent
if errorlevel 1 (
    echo ERROR: Node.js 安装失败，请手动安装
    pause
    exit /b 1
)

echo INFO: Node.js 安装完成，请重启脚本
pause
exit /b 0

:check_npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo WARN: npm 未安装
    exit /b 1
)

for /f "tokens=*" %%a in ('npm --version') do echo INFO: npm 已安装，版本: %%a
exit /b 0

:install_dependencies
if not exist "node_modules" (
    echo INFO: 正在安装项目依赖...
    npm install
) else (
    echo INFO: 依赖已安装，跳过安装步骤
)
exit /b 0

:start_dev
echo INFO: 启动开发环境...
npm run electron:dev
exit /b 0
