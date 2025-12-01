#!/bin/bash

echo "🚀 Iniciando desarrollo local..."

# Función para manejar señales de interrupción
cleanup() {
    echo ""
    echo "🛑 Deteniendo servicios..."
    kill $(jobs -p) 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ Ejecuta este script desde el directorio raíz del proyecto"
    exit 1
fi

echo "🔍 Verificando servicios..."

# Verificar si los puertos están libres
check_port() {
    local port=$1
    local name=$2
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Puerto $port ($name) está ocupado"
        return 1
    else
        echo "✅ Puerto $port ($name) disponible"
        return 0
    fi
}

check_port 8000 "Laravel API"
check_port 3000 "Express API"
check_port 4200 "Angular Frontend"

echo ""
echo "🌟 Iniciando servicios..."

# Iniciar Laravel en background
cd backend-laravel-api
php artisan serve --host=127.0.0.1 --port=8000 &
PID_LARAVEL=$!
cd ..

# Iniciar Express en background
cd backend-express-api
npm start &
PID_EXPRESS=$!
cd ..

# Iniciar Angular en background
cd frontend-angular-app
ng serve --host=0.0.0.0 --port=4200 &
PID_ANGULAR=$!
cd ..

echo ""
echo "🎉 Servicios iniciados!"
echo ""
echo "🌐 URLs disponibles:"
echo "  📱 Frontend Angular:  http://localhost:4200"
echo "  🔧 Laravel API:       http://localhost:8000"
echo "  ⚡ Express API:       http://localhost:3000"
echo ""
echo "💡 Presiona Ctrl+C para detener todos los servicios"

# Esperar a que terminen los procesos
wait $PID_LARAVEL $PID_EXPRESS $PID_ANGULAR