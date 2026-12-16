@echo off
chcp 65001 >nul
echo ===============================================
echo   Envoi de SmileCare sur Vercel
echo ===============================================
echo.
echo Si une question apparait, repondez comme dans le guide LISEZ-MOI-VERCEL.txt
echo.
call npx vercel@latest --prod
echo.
echo Termine. Si vous voyez "Production" avec un lien, c est en ligne.
pause
