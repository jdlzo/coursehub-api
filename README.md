# CourseHub API

API REST + GraphQL para gestionar cursos, estudiantes y matrículas. Construida con NestJS, TypeORM y PostgreSQL, con autenticación JWT, roles, validación global, Swagger y un formato de error uniforme.

## Contenido

- [Stack](#stack)
- [Requisitos](#requisitos)
- [Configuración](#configuración)
- [Instalación](#instalación)
- [Ejecución](#ejecución)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Docker](#docker)
- [API](#api)
- [Flujo de demostración](#flujo-de-demostración)
- [Decisiones de diseño](#decisiones-de-diseño)
- [Estructura del proyecto](#estructura-del-proyecto)

## Stack

- Node.js 24 y TypeScript 6
- NestJS 12 (REST, GraphQL con Apollo y Swagger)
- PostgreSQL + TypeORM 1.x
- JWT (Passport) + bcrypt + throttling
- Vitest + Supertest para pruebas unitarias y e2e
- Docker multi-stage + Docker Compose

## Requisitos

- Node.js 24 (`node --version`)
- npm 11+
- PostgreSQL 16 o Docker
- Git

## Configuración

1. Copia el archivo de ejemplo:

   ```bash
   cp .env.example .env
   # Windows PowerShell: Copy-Item .env.example .env
   ```

2. Ajusta los valores. Variables soportadas:

   | Variable            | Obligatoria | Default       | Descripción                                      |
   | ------------------- | ----------- | ------------- | ------------------------------------------------ |
   | `NODE_ENV`          | No          | `development` | `development`, `test` o `production`             |
   | `PORT`              | No          | `4000`        | Puerto HTTP                                      |
   | `CORS_ORIGIN`       | No          | cualquier origen | Orígenes permitidos, separados por coma       |
   | `DATABASE_HOST`     | Sí          | —             | Host de PostgreSQL                               |
   | `DATABASE_PORT`     | No          | `5432`        | Puerto de PostgreSQL                             |
   | `DATABASE_NAME`     | Sí          | —             | Nombre de la base de datos                       |
   | `DATABASE_USER`     | Sí          | —             | Usuario de PostgreSQL                            |
   | `DATABASE_PASSWORD` | Sí          | —             | Contraseña de PostgreSQL (puede ir vacía)        |
   | `JWT_SECRET`        | Sí          | —             | Secreto de al menos 32 caracteres                |
   | `JWT_EXPIRES_IN`    | No          | `15m`         | Vigencia del token (formato de `jsonwebtoken`)   |

3. Crea la base de datos local si no existe:

   ```sql
   CREATE DATABASE coursehub;
   ```

En `development` y `test` TypeORM sincroniza el esquema desde las entidades. En `production` se ejecutan las migraciones versionadas al arrancar (`src/database/migrations`).

## Instalación

```bash
npm ci
```

## Ejecución

```bash
# Desarrollo con recarga
npm run start:dev

# Compilar y ejecutar como producción
npm run build
npm run start:prod
```

Servicios disponibles:

- API REST: `http://localhost:4000/v1`
- Swagger UI: `http://localhost:4000/api`
- GraphQL: `http://localhost:4000/graphql` (playground solo fuera de producción)
- Salud: `http://localhost:4000/health`

## Pruebas y calidad

```bash
# Lint (oxlint)
npm run lint

# Pruebas unitarias (no requieren base de datos)
npm test

# Pruebas e2e (requieren PostgreSQL y variables DATABASE_*)
npm run test:e2e

# Cobertura
npm run test:cov
```

El workflow `.github/workflows/quality.yml` levanta PostgreSQL 16, ejecuta lint, pruebas unitarias, pruebas e2e y el build en cada push o pull request.

## Docker

La forma más rápida de levantar API + PostgreSQL:

```bash
docker compose up --build
```

- API: `http://localhost:4000`
- Swagger UI: `http://localhost:4000/api`
- PostgreSQL: dentro de la red de Compose (no se publica al host)

Si el puerto 4000 está ocupado, usa otro puerto de host sin tocar el contenedor:

```bash
API_PORT=4010 docker compose up --build
# PowerShell: $env:API_PORT='4010'; docker compose up --build
```

Compose usa `NODE_ENV=production`, por lo que el esquema se crea con la migración inicial. Cambia `JWT_SECRET` en producción:

```bash
JWT_SECRET="un-secreto-largo-y-aleatorio" docker compose up --build
```

## API

### Autenticación

| Método | Ruta                 | Acceso        | Descripción                     |
| ------ | -------------------- | ------------- | ------------------------------- |
| POST   | `/v1/auth/register`  | Público       | Registra un usuario (`student`) |
| POST   | `/v1/auth/login`     | Público (5/min) | Devuelve `accessToken`        |
| GET    | `/v1/auth/me`        | Autenticado   | Perfil del token actual         |

### Cursos

| Método | Ruta                | Acceso                          |
| ------ | ------------------- | ------------------------------- |
| GET    | `/v1/courses`       | Público                         |
| GET    | `/v1/courses/:id`   | Público                         |
| POST   | `/v1/courses`       | Autenticado                     |
| PATCH  | `/v1/courses/:id`   | Dueño del curso o administrador |
| DELETE | `/v1/courses/:id`   | Administrador                   |

`GET /v1/courses` acepta `level`, `page`, `limit`, `sortBy` (`id`, `title`, `level`) y `order` (`ASC`, `DESC`).

### Estudiantes y matrículas

| Recurso         | Lectura | Escritura     | Borrado       |
| --------------- | ------- | ------------- | ------------- |
| `/v1/students`  | Pública | Autenticado   | Administrador |
| `/v1/matriculas`| Pública | Autenticado   | Administrador |

### Formato de error

Todos los errores REST usan la misma estructura:

```json
{
  "statusCode": 404,
  "error": "NotFoundException",
  "message": "Course 99 not found",
  "path": "/v1/courses/99",
  "timestamp": "2026-12-01T19:00:00.000Z"
}
```

En GraphQL el error conserva el `code` estándar en `extensions`.

## Flujo de demostración

Con la API levantada:

1. Registra un usuario y guarda el token:

   ```bash
   curl -X POST http://localhost:4000/v1/auth/register \
     -H "Content-Type: application/json" \
     -d "{\"email\":\"demo@coursehub.test\",\"password\":\"Password123!\"}"

   curl -X POST http://localhost:4000/v1/auth/login \
     -H "Content-Type: application/json" \
     -d "{\"email\":\"demo@coursehub.test\",\"password\":\"Password123!\"}"
   ```

2. Crea un curso con el token:

   ```bash
   curl -X POST http://localhost:4000/v1/courses \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <accessToken>" \
     -d "{\"title\":\"NestJS avanzado\",\"level\":\"advanced\"}"
   ```

3. Consulta los cursos y el detalle:

   ```bash
   curl http://localhost:4000/v1/courses
   curl http://localhost:4000/v1/courses/1
   ```

4. Prueba la extensión GraphQL:

   ```bash
   curl -X POST http://localhost:4000/graphql \
     -H "Content-Type: application/json" \
     -d "{\"query\":\"{ courses { id title level } }\"}"
   ```

La colección de peticiones lista para VS Code REST Client está en [`docs/demo.http`](docs/demo.http).

## Decisiones de diseño

La defensa completa de las decisiones de arquitectura, seguridad, calidad y operación está en [`docs/adr/0001-decisiones-arquitectura-seguridad-calidad-operacion.md`](docs/adr/0001-decisiones-arquitectura-seguridad-calidad-operacion.md). Resumen:

- **Arquitectura:** módulos por dominio y puertos/adaptadores en cursos (`CoursesService` para lectura/creación, `UpdateCourseUseCase` para la regla de propiedad).
- **Seguridad:** JWT con rol consultado en base de datos en cada petición, escrituras autenticadas, borrados solo para administradores y contraseñas con bcrypt.
- **Calidad:** validación global, errores uniformes, Swagger, pruebas unitarias y e2e con PostgreSQL real en CI.
- **Operación:** Docker multi-stage, Compose con PostgreSQL, healthcheck y migraciones automáticas en producción.

El mapeo punto por punto contra la checklist de la última sesión está en [`docs/CUMPLIMIENTO.md`](docs/CUMPLIMIENTO.md).

## Estructura del proyecto

```text
src/
  auth/                 Registro, login, JWT y roles
  common/               Filtro de errores, interceptor y middleware
  courses/              Dominio de cursos (controller, service, GraphQL, puertos)
  database/migrations/  Migración inicial para producción
  matricula/            Matrículas
  students/             Estudiantes
  users/                Usuarios y roles
  app.setup.ts          Configuración compartida (REST, versionado, Swagger)
  main.ts               Punto de entrada
test/                   Pruebas e2e
docs/                   ADR, checklist y colección de peticiones
```
