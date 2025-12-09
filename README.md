# Sistema de Gestión de Tickets

## 👨‍💻 Desarrollador
- **Nombre**: Santiago Portillo
- **Clan**: Tayrona

## 🚀 Enlace al Repositorio
[GitHub Repository](https://github.com/SantiagoPortillo1/Prueba-de-Desempe-o-M-dulo-Node.js-con-NestJS-y-TypeORM.git)

## 📋 Requisitos Previos
- Node.js (v16 o superior)
- npm o yarn
- PostgreSQL (v12 o superior)
- Git

## 🛠 Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/SantiagoPortillo1/Prueba-de-Desempe-o-M-dulo-Node.js-con-NestJS-y-TypeORM.git
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env
   ```
   Luego, edita el archivo `.env` con tus credenciales.

4. **Configurar la base de datos**
   ```bash
   # Crear base de datos
   createdb tickets_db
   
   # Ejecutar migraciones
   npm run migration:run
   
   # O restaurar desde el dump
   psql -U postgres -d tickets_db < database/dump.sql
   ```

5. **Iniciar el servidor**
   ```bash
   # Modo desarrollo
   npm run start:dev
   
   # Modo producción
   npm run build
   npm run start:prod
   ```

## 🌐 Documentación de la API (Swagger)
Una vez que el servidor esté en ejecución, puedes acceder a la documentación de la API en:

📚 **Swagger UI**: http://localhost:3000/docs

## 🔍 Ejemplos de Endpoints

### Autenticación
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

### Crear un Ticket
```http
POST /tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Problema con el servidor",
  "description": "El servidor no responde a las peticiones",
  "clientId": "550e8400-e29b-41d4-a716-446655440001",
  "categoryId": "550e8400-e29b-41d4-a716-446655440002"
}
```

### Actualizar un Ticket
```http
PATCH /tickets/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress",
  "technicianId": "550e8400-e29b-41d4-a716-446655440003"
}
```

## 🗃️ Estructura de la Base de Datos

El archivo `database/dump.sql` contiene la estructura completa de la base de datos junto con datos de ejemplo.

## 🔒 Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# Configuración de la base de datos
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=tu_contraseña
DB_DATABASE=tickets_db

# Configuración de JWT
JWT_SECRET=tu_clave_secreta_jwt
JWT_EXPIRES_IN=1d

# Configuración del servidor
PORT=3000
NODE_ENV=development
```

## 🧪 Ejecutar Pruebas

```bash
# Ejecutar pruebas unitarias
npm test

# Ejecutar pruebas e2e
npm run test:e2e

# Ver cobertura de pruebas
npm run test:cov
```

## 📝 Licencia
Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.
