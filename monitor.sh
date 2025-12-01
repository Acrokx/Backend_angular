#!/bin/bash
# monitor.sh - Script de monitoreo básico para la aplicación full-stack

set -e

# Configuración
SERVER_NAME=$(hostname)
LOG_FILE="/var/log/app-monitor.log"
SLACK_WEBHOOK_URL="${SLACK_WEBHOOK_URL:-}" # Configurar en variables de entorno

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Función para logging
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $*" | tee -a "$LOG_FILE"
}

# Función para enviar alertas
send_alert() {
    local message="$1"
    local severity="${2:-warning}"

    log "ALERT [$severity]: $message"

    # Enviar por email si está configurado
    if command -v mail &> /dev/null && [ -n "$ADMIN_EMAIL" ]; then
        echo "$message" | mail -s "[$severity] Server Alert - $SERVER_NAME" "$ADMIN_EMAIL"
    fi

    # Enviar a Slack si está configurado
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        curl -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"🚨 [$severity] $SERVER_NAME: $message\"}" \
            "$SLACK_WEBHOOK_URL" 2>/dev/null || true
    fi
}

# Función para verificar servicios
check_service() {
    local service="$1"
    local service_name="$2"

    if systemctl is-active --quiet "$service" 2>/dev/null; then
        echo -e "${GREEN}✅${NC} $service_name: Running"
        return 0
    else
        echo -e "${RED}❌${NC} $service_name: Not running"
        send_alert "Service $service_name is not running" "error"
        return 1
    fi
}

# Función para verificar uso de recursos
check_disk_usage() {
    local threshold="${1:-80}"
    local disk_usage
    disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')

    if [ "$disk_usage" -gt "$threshold" ]; then
        send_alert "Disk usage is ${disk_usage}% (threshold: ${threshold}%)" "warning"
        echo -e "${YELLOW}⚠️${NC}  Disk usage: ${disk_usage}%"
        return 1
    else
        echo -e "${GREEN}✅${NC} Disk usage: ${disk_usage}%"
        return 0
    fi
}

check_memory_usage() {
    local threshold="${1:-85}"
    local memory_usage
    memory_usage=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')

    if [ "$memory_usage" -gt "$threshold" ]; then
        send_alert "Memory usage is ${memory_usage}% (threshold: ${threshold}%)" "warning"
        echo -e "${YELLOW}⚠️${NC}  Memory usage: ${memory_usage}%"
        return 1
    else
        echo -e "${GREEN}✅${NC} Memory usage: ${memory_usage}%"
        return 0
    fi
}

check_cpu_usage() {
    local threshold="${1:-90}"
    local cpu_usage
    cpu_usage=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')

    if [ "$(echo "$cpu_usage > $threshold" | bc -l)" -eq 1 ]; then
        send_alert "CPU usage is ${cpu_usage}% (threshold: ${threshold}%)" "warning"
        echo -e "${YELLOW}⚠️${NC}  CPU usage: ${cpu_usage}%"
        return 1
    else
        echo -e "${GREEN}✅${NC} CPU usage: ${cpu_usage}%"
        return 0
    fi
}

# Función para verificar conectividad de aplicaciones
check_app_health() {
    local url="$1"
    local app_name="$2"

    if curl -f -s --max-time 10 "$url" > /dev/null 2>&1; then
        echo -e "${GREEN}✅${NC} $app_name health check: OK"
        return 0
    else
        echo -e "${RED}❌${NC} $app_name health check: FAILED"
        send_alert "$app_name health check failed (URL: $url)" "error"
        return 1
    fi
}

# Función para verificar base de datos
check_database() {
    if command -v mysql &> /dev/null; then
        if mysql -u"${DB_USER:-root}" -p"${DB_PASS:-}" -e "SELECT 1;" "${DB_NAME:-backend_laravel_api}" > /dev/null 2>&1; then
            echo -e "${GREEN}✅${NC} Database: Connected"
            return 0
        else
            echo -e "${RED}❌${NC} Database: Connection failed"
            send_alert "Database connection failed" "error"
            return 1
        fi
    else
        echo -e "${YELLOW}⚠️${NC}  MySQL client not found, skipping DB check"
        return 0
    fi
}

# Función principal
main() {
    log "=== Starting system monitoring ==="

    echo "🔍 System Health Check - $SERVER_NAME"
    echo "========================================"

    # Verificar servicios del sistema
    echo ""
    echo "📊 System Services:"
    check_service "nginx" "Nginx"
    check_service "php8.2-fpm" "PHP-FPM"
    check_service "mysql" "MySQL"
    check_service "redis-server" "Redis"

    # Verificar recursos del sistema
    echo ""
    echo "💾 System Resources:"
    check_disk_usage 80
    check_memory_usage 85
    check_cpu_usage 90

    # Verificar aplicaciones
    echo ""
    echo "🌐 Applications:"
    check_app_health "http://localhost:8000/api/health" "Laravel API"
    check_app_health "http://localhost:3000/api/health" "Express API"
    check_app_health "http://localhost" "Frontend App"

    # Verificar base de datos
    echo ""
    echo "🗄️  Database:"
    check_database

    # Verificar procesos Node.js
    echo ""
    echo "⚙️  Node.js Processes:"
    if pgrep -f "node.*index.js" > /dev/null; then
        local node_count
        node_count=$(pgrep -f "node.*index.js" | wc -l)
        echo -e "${GREEN}✅${NC} Node.js processes: $node_count running"
    else
        echo -e "${RED}❌${NC} Node.js processes: None running"
        send_alert "No Node.js processes running" "error"
    fi

    # Verificar PM2 si está disponible
    if command -v pm2 &> /dev/null; then
        echo ""
        echo "🚀 PM2 Processes:"
        pm2 jlist 2>/dev/null | jq -r '.[] | "✅ \(.name): \(.pm2_env.status)"' 2>/dev/null || echo "Unable to check PM2 status"
    fi

    echo ""
    echo "✅ Monitoring completed at $(date)"
    log "=== Monitoring completed ==="
}

# Ejecutar función principal
main "$@"