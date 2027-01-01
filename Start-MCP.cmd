@echo off
cd /d "%~dp0"
set PORT=4176
set DEALRADAR_LIVE=YES
set DEALRADAR_TRANSPORT=MCP
powershell.exe -NoProfile -Command "if (-not $env:PRODUCK_API_KEY) { $k=Read-Host 'Produck key (hidden)' -AsSecureString; $env:PRODUCK_API_KEY=[System.Net.NetworkCredential]::new('', $k).Password }; node server.mjs"
pause
