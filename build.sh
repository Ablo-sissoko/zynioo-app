#!/bin/bash

# Script de build pour les deux projets
# Usage: ./build.sh

echo "🔨 Building Admin_Vente_en_ligne..."
cd Admin_Vente_en_ligne
npm run build
echo "✅ Admin_Vente_en_ligne build completed!"

echo ""
echo "🔨 Building vente_en_ligne..."
cd ../vente_en_ligne
npm run build
echo "✅ vente_en_ligne build completed!"

echo ""
echo "📦 Copying .htaccess files..."
cp ../Admin_Vente_en_ligne/dist/.htaccess Admin_Vente_en_ligne/dist/.htaccess 2>/dev/null || echo "⚠️  .htaccess already exists in Admin_Vente_en_ligne/dist/"
cp ../vente_en_ligne/dist/.htaccess vente_en_ligne/dist/.htaccess 2>/dev/null || echo "⚠️  .htaccess already exists in vente_en_ligne/dist/"

echo ""
echo "✨ Build completed successfully!"
echo "📁 Build files are ready in:"
echo "   - Admin_Vente_en_ligne/dist/"
echo "   - vente_en_ligne/dist/"
echo ""
echo "📤 Ready to deploy on cPanel!"

