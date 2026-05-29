@echo off
title HR Management System Launcher

echo ========================================
echo   HR Management System
echo ========================================
echo.
echo Starting the application...
echo.

REM Start the Node.js backend server in a new window
echo Starting backend server...
start "HR Backend Server" "%~dp0START_SERVER.bat"

REM Wait 3 seconds for server to start
timeout /t 3 /nobreak >nul

REM Open the login page in default browser
echo Opening application in browser...
start "" "http://localhost:8000"
cd Frontend
start "" "login.html"

echo.
echo Application started successfully!
echo.
echo The backend server is running in a separate window.
echo Please keep that window open while using the application.
echo.
pause
