@echo off
cd /d "%~dp0"
set DEALRADAR_LIVE=NO
set PORT=4174
start "" "http://127.0.0.1:4174/"
node server.mjs
pause
