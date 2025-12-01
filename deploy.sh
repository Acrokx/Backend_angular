#!/bin/bash
set -e

echo "🚀 Iniciando deployment de aplicación full-stack..."

# Variables de configuración
SERVER_USER="deploy"
SERVER_HOST="tu-servidor.com"
APP_DIR="/var/www/backend-laravel-api"
BACKUP_DIR="/var/backups/backend-laravel-api"

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para imprimir mensajes coloreados
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar dependencias locales
print_status "Verificando dependencias locales..."
if ! command -v rsync &> /dev/null; then
    print_error "rsync no está instalado. Instálalo con: apt-get install rsync"
    exit 1
fi

if ! command -v ssh &> /dev/null; then
    print_error "ssh no está instalado o configurado"
    exit 1
fi

# Crear backup en el servidor
print_status "Creando backup en el servidor..."
ssh $SERVER_USER@$SERVER_HOST "
sudo mkdir -p $BACKUP_DIR
sudo cp -r $APP_DIR $BACKUP_DIR/backup-\$(date +%Y%m%d-%H%M%S) 2>/dev/null || true
sudo find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} + 2>/dev/null || true
" || print_warning "No se pudo crear backup (posible primera instalación)"

# Build del frontend Angular
print_status "Building frontend Angular..."
cd frontend-angular-app
npm ci
ng build --configuration=production
cd ..
print_status "Frontend compilado exitosamente"

# Subir archivos al servidor
print_status "Subiendo archivos al servidor..."
rsync -avz --delete \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='storage/logs' \
    --exclude='.env' \
    --exclude='*.log' \
    --exclude='.vscode' \
    --exclude='tests' \
    ./ $SERVER_USER@$SERVER_HOST:$APP_DIR/

print_status "Archivos subidos exitosamente"

# Ejecutar comandos en el servidor
print_status "Configurando aplicación en el servidor..."
ssh $SERVER_USER@$SERVER_HOST "
cd $APP_DIR

# Backend Laravel
if [ -f 'composer.json' ]; then
    print_status 'Instalando dependencias de Laravel...'
    composer install --no-dev --optimize-autoloader
    php artisan config:cache
    php artisan route:cache
    php artisan view:cache
    php artisan migrate --force
    print_status 'Laravel configurado'
fi

# Backend Express
if [ -f 'backend-express-api/package.json' ]; then
    cd backend-express-api
    print_status 'Instalando dependencias de Express...'
    npm ci --production
    print_status 'Express configurado'
    cd ..
fi

# Frontend Angular (ya compilado)
if [ -d 'frontend-angular-app/dist' ]; then
    print_status 'Frontend Angular listo'
fi

# Configurar permisos
print_status 'Configurando permisos...'
sudo chown -R www-data:www-data storage bootstrap/cache 2>/dev/null || true
sudo chmod -R 775 storage bootstrap/cache 2>/dev/null || true

# Reiniciar servicios
print_status 'Reiniciando servicios...'
sudo systemctl reload nginx 2>/dev/null || print_warning 'nginx no disponible'
sudo systemctl restart php8.2-fpm 2>/dev/null || print_warning 'php-fpm no disponible'

# Iniciar/ reiniciar servicios Node.js con PM2
if command -v pm2 &> /dev/null; then
    cd backend-express-api
    pm2 restart backend-express-api || pm2 start src/index.js --name backend-express-api
    cd ..
    print_status 'Servicios Node.js gestionados con PM2'
else
    print_warning 'PM2 no disponible, servicios Node.js no iniciados'
fi
"

print_status "✅ Deployment completado exitosamente!"
print_status "📊 Resumen:"
print_status "   - Laravel API: http://$SERVER_HOST/api/"
print_status "   - Express API: http://$SERVER_HOST:3000/api/"
print_status "   - Frontend: http://$SERVER_HOST/"
print_status "   - Backups: $BACKUP_DIR"

# Verificación final
print_status "Verificando servicios..."
ssh $SERVER_USER@$SERVER_HOST "
# Verificar Laravel
if curl -s http://localhost/api/products | grep -q 'data'; then
    echo '✅ Laravel API: OK'
else
    echo '❌ Laravel API: ERROR'
fi

# Verificar Express (si está corriendo)
if pgrep -f 'node.*index.js' > /dev/null; then
    echo '✅ Express API: OK'
else
    echo '❌ Express API: NO CORRIENDO'
fi
"