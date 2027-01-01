@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "if (-not $env:PRODUCK_API_KEY) { $k=Read-Host 'Produck key (hidden)' -AsSecureString; $env:PRODUCK_API_KEY=[System.Net.NetworkCredential]::new('', $k).Password }; node inspect-mcp.mjs"
pause
