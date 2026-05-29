@echo off
title HR Management System - Backend Server

echo ========================================
echo   HR Management System - Backend Server
echo ========================================
echo.
echo Starting the server...
echo.
echo Server will run on http://localhost:8000
echo.
echo IMPORTANT: Keep this window open while using the application!
echo To stop the server, close this window or press Ctrl+C
echo.
echo ========================================
echo.

cd /d "%~dp0"
node index.js

pause
