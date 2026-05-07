@echo off
chcp 65001 >nul
set "SERVER=%~dp0backend\server.js"

echo.
echo [500天纪念日] 将新开一个窗口运行服务，请勿关闭该窗口。
echo.

start "500天纪念日-服务" cmd /k node "%SERVER%"

timeout /t 2 /nobreak >nul
start "" "http://localhost:3344/"

echo 已尝试打开浏览器。若仍无法连接，请等 2 秒后刷新页面。
echo.
pause
