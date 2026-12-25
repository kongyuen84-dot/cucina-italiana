@echo off
title Mercato del Sole — Local Server
cd /d "%~dp0"
echo Starting Mercato del Sole...
start "" "http://127.0.0.1:8080/game/index.html"
node serve.mjs
pause
