@echo off
rem use the version copy bin/bun.exe (placed by hisho) if present, else bun on PATH (dev from the repo)
set "HISHO_BUN=%~dp0..\..\..\bin\bun.exe"
if not exist "%HISHO_BUN%" set "HISHO_BUN=bun"
"%HISHO_BUN%" "%~dp0..\src\diagram.ts" %*
exit /b %errorlevel%
