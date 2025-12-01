#!/bin/bash

echo "🚀 Configurando entorno de desarrollo full-stack..."

# Verificar dependencias
echo "📋 Verificando dependencias..."
command -v node >/dev/null 2>&1 || { echo "❌ Node.js no está instalado"; exit 1; }
command -v php >/dev/null 2>&1 || { echo "❌ PHP no está instalado"; exit 1; }
command -v composer >/dev/null 2>&1 || { echo "❌ Composer no está instalado"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "⚠️  Docker no está instalado - solo se configurará desarrollo local"; }

echo "✅ Dependencias verificadas"

# Setup Laravel
echo "🔧 Configurando Laravel..."
cd backend-laravel-api
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "📄 Archivo .env creado"
fi
composer install --no-interaction
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force
cd ..

# Setup Express
echo "🔧 Configurando Express..."
cd backend-express-api
npm install
cd ..

# Setup Angular
echo "🔧 Configurando Angular..."
cd frontend-angular-app
npm install
cd ..

echo "✅ Setup completado!"
echo ""
echo "🎯 Comandos disponibles:"
echo "  ./scripts/dev.sh          - Iniciar desarrollo local"
echo "  ./scripts/dev-docker.sh   - Iniciar desarrollo con Docker"
echo "  docker-compose up --build - Iniciar con Docker Compose"
echo ""
echo "🌐 URLs de desarrollo:"
echo "  Frontend: http://localhost:4200"
echo "  Laravel API: http://localhost:8000"
echo "  Express API: http://localhost:3000"