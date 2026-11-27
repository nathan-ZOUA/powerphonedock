@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo   PowerPhoneDock - Lancement en local
echo ====================================================

where npm >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERREUR] Node.js / npm n'est pas installe ou introuvable dans le PATH.
  echo Installez Node.js LTS depuis https://nodejs.org/ puis relancez ce script.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installation des dependances npm (premier lancement)...
  call npm install --no-audit --no-fund
  if %errorlevel% neq 0 (
    echo [ERREUR] Echec de npm install.
    pause
    exit /b 1
  )
)

echo Demarrage du serveur Vite et ouverture dans le navigateur...
call npm run dev -- --open
pause
