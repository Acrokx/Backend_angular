# 🚀 Full-Stack Application: Laravel + Express + Angular

Una aplicación full-stack completa con backend dual (Laravel y Express), frontend Angular y orquestación Docker.

## 📋 Características

- ✅ **Backend Laravel**: API REST con autenticación JWT y middleware personalizado
- ✅ **Backend Express**: API alternativa con Sequelize ORM
- ✅ **Frontend Angular**: SPA moderna con componentes standalone
- ✅ **Base de datos**: MySQL con relaciones Eloquent
- ✅ **Docker**: Contenedorización completa con Docker Compose
- ✅ **Autenticación**: JWT + API Key middleware
- ✅ **Testing**: Seeders y factories para datos de prueba

## 🏗️ Arquitectura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Angular       │    │   Laravel       │    │   Express       │
│   (4200)        │    │   (8000)        │    │   (3000)        │
│                 │    │                 │    │                 │
│   Nginx SPA     │◄──►│   PHP 8.2       │◄──►│   Node.js 20    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 ▼
                    ┌─────────────────┐
                    │   MySQL 8.0     │
                    │   (3306)        │
                    │                 │
                    │   Persistent    │
                    └─────────────────┘
```

## 🚀 Inicio Rápido

### Opción 1: Desarrollo Local

```bash
# 1. Configurar entorno
./scripts/setup.sh

# 2. Iniciar desarrollo
./scripts/dev.sh
```

### Opción 2: Desarrollo con Docker

```bash
# 1. Configurar entorno
./scripts/setup.sh

# 2. Iniciar con Docker
./scripts/dev-docker.sh
```

### Opción 3: Docker Compose Manual

```bash
# Construir y ejecutar todos los servicios
docker-compose up --build -d

# Ver logs
docker-compose logs

# Detener servicios
docker-compose down
```

## 🌐 URLs de Acceso

- **Frontend Angular**: http://localhost:4200
- **Laravel API**: http://localhost:8000
- **Express API**: http://localhost:3000
- **Base de datos**: localhost:3306

## 📁 Estructura del Proyecto

```
.
├── backend-laravel-api/       # API Laravel
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── Dockerfile
├── backend-express-api/       # API Express
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── frontend-angular-app/      # Frontend Angular
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── scripts/                   # Scripts de automatización
│   ├── setup.sh
│   ├── dev.sh
│   └── dev-docker.sh
├── docker-compose.yml
└── README.md
```

## 🔧 APIs Disponibles

### Laravel API (http://localhost:8000)

#### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Login de usuario

#### Productos (Requiere autenticación)
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `GET /api/products/{id}` - Obtener producto
- `PUT /api/products/{id}` - Actualizar producto
- `DELETE /api/products/{id}` - Eliminar producto

#### Admin (Requiere API Key)
- `GET /api/admin/products` - Listar productos (admin)

### Express API (http://localhost:3000)

#### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Login de usuario

#### Productos (Requiere autenticación)
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `GET /api/products/{id}` - Obtener producto
- `PUT /api/products/{id}` - Actualizar producto
- `DELETE /api/products/{id}` - Eliminar producto

## 🔐 Autenticación

### JWT Authentication
```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Usar token en requests
curl -X GET http://localhost:8000/api/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### API Key Authentication
```bash
# Usar API Key
curl -X GET http://localhost:8000/api/admin/products \
  -H "X-API-KEY: mi-api-key-super-secreta-2024"
```

## 🗄️ Base de Datos

### Relaciones
- **Products ↔ Categories**: Un producto pertenece a una categoría
- **Categories → Products**: Una categoría tiene muchos productos

### Datos de Prueba
- **Productos**: 23 productos (3 manuales + 20 generados)
- **Categorías**: Tabla preparada para asignar categorías

## 🐳 Comandos Docker Útiles

```bash
# Ver contenedores ejecutándose
docker ps

# Ver logs de un servicio
docker-compose logs backend-laravel

# Ejecutar comando en contenedor
docker-compose exec backend-laravel bash

# Detener y limpiar
docker-compose down -v
docker system prune -a
```

## 📊 Desarrollo y Testing

### Crear nuevos productos
```bash
# Laravel
php artisan make:model NewModel -m
php artisan make:controller NewController

# Express
# Crear archivos manualmente en src/

# Angular
ng generate component components/new-component
ng generate service services/new-service
```

### Ejecutar tests
```bash
# Laravel
php artisan test

# Angular
ng test

# Express
npm test
```

## 🚀 Despliegue

### Producción con Docker
```bash
# Construir para producción
docker-compose -f docker-compose.prod.yml up --build -d
```

### Variables de Entorno
Configurar las siguientes variables en producción:
- `DB_*`: Configuración de base de datos
- `JWT_SECRET`: Secreto para JWT
- `API_KEY`: Clave para middleware API

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📞 Soporte

Si tienes preguntas o problemas:
1. Revisa los logs: `docker-compose logs`
2. Verifica la documentación
3. Abre un issue en el repositorio

---

**¡Feliz desarrollo! 🎉**
"# Backend_angular"  
