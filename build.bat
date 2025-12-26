@echo off
REM Script de build pour les deux projets (Windows)
REM Usage: build.bat

echo 🔨 Building Admin_Vente_en_ligne...
cd Admin_Vente_en_ligne
call npm run build
echo ✅ Admin_Vente_en_ligne build completed!

echo.
echo 🔨 Building vente_en_ligne...
cd ..\vente_en_ligne
call npm run build
echo ✅ vente_en_ligne build completed!

echo.
echo ✨ Build completed successfully!
echo 📁 Build files are ready in:
echo    - Admin_Vente_en_ligne\dist\
echo    - vente_en_ligne\dist\
echo.
echo 📤 Ready to deploy on cPanel!
pause

