#!/bin/bash

echo "🐳 Iniciando desarrollo con Docker Compose..."

# Verificar que Docker esté instalado
if ! command -v docker >/dev/null 2>&1; then
    echo "❌ Docker no está instalado"
    exit 1
fi

if ! command -v docker-compose >/dev/null 2>&1; then
    echo "❌ Docker Compose no está instalado"
    exit 1
fi

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Ejecuta este script desde el directorio raíz del proyecto"
    exit 1
fi

echo "🔨 Construyendo y levantando servicios..."
docker-compose up --build -d

echo ""
echo "⏳ Esperando a que los servicios estén listos..."
sleep 10

echo ""
echo "🎉 Servicios Docker iniciados!"
echo ""
echo "🌐 URLs disponibles:"
echo "  📱 Frontend Angular:  http://localhost:4200"
echo "  🔧 Laravel API:       http://localhost:8000"
echo "  ⚡ Express API:       http://localhost:3000"
echo "  🗄️  Base de datos:     localhost:3306"
echo ""
echo "📊 Comandos útiles:"
echo "  docker-compose logs              - Ver logs de todos los servicios"
echo "  docker-compose logs backend-laravel - Ver logs específicos"
echo "  docker-compose down              - Detener servicios"
echo "  docker-compose down -v           - Detener y eliminar volúmenes"
echo ""
echo "💡 Los servicios están ejecutándose en segundo plano"