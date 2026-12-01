# ADR 0001 — Arquitectura modular con seguridad y operación verificables

- **Estado:** aceptada
- **Fecha:** 2026-12-01
- **Contexto:** última sesión de CourseHub API

## Contexto

CourseHub API nació como un ejercicio de NestJS que fue creciendo por semanas: cursos, estudiantes, matrículas, autenticación JWT, GraphQL y Docker. El resultado tenía tres problemas: endpoints de escritura abiertos, un rol `ADMIN` incrustado en el token y pruebas/CI en rojo. La checklist final exige demostrar una decisión defendible en arquitectura, seguridad, calidad y operación, no solo que la API “funcione”.

## Decisión

Se adopta una **arquitectura modular por dominio con puertos/adaptadores en el agregado de cursos**, apoyada en cuatro decisiones transversales:

1. **Arquitectura:** cada dominio (`auth`, `courses`, `students`, `matricula`, `users`) es un módulo NestJS. En cursos, la lectura/creación vive en `CoursesService` y la regla de negocio “solo el dueño o un administrador edita” vive en `UpdateCourseUseCase`, que depende del puerto `CourseRepository` y del adaptador `TypeOrmCourseRepository`.
2. **Seguridad:** el JWT solo identifica al usuario (`sub`, `email`). El rol se consulta en base de datos en cada petición desde `JwtStrategy.validate`, de modo que un cambio o revocación de rol surte efecto sin esperar a que expire el token. Las escrituras requieren autenticación; los borrados, rol `admin`; la contraseña se guarda con bcrypt (coste 12).
3. **Calidad:** `configureApp()` centraliza versionado, `ValidationPipe` estricto, CORS, filtro de errores e interceptor de tiempos, y es reutilizado por `main.ts` y por las pruebas e2e. Vitest cubre unidad y e2e; el CI levanta PostgreSQL real y ejecuta lint, unitarias, e2e y build.
4. **Operación:** Docker multi-stage con usuario no-root, healthcheck en `/health`, `docker compose` con PostgreSQL y migración inicial ejecutada automáticamente cuando `NODE_ENV=production`.

## Alternativas consideradas

### Arquitectura

- **Todo en servicios:** más simple al principio, pero mezcla reglas de negocio con acceso a datos y dificulta probar la regla de propiedad sin base de datos.
- **Hexagonal completa en todos los dominios:** más consistente, pero desproporcionada para el tamaño actual y con más indirección de la necesaria.

Se eligió hexagonal solo donde aporta una regla de negocio real (cursos) y módulos NestJS directos en el resto.

### Seguridad

- **Incluir el rol en el JWT y confiar en él:** evita una consulta por petición, pero un token robado conserva privilegios aunque se degrade el rol. Se descartó por el requisito de API protegida.
- **Sesiones en servidor:** permiten revocación inmediata, pero añaden estado y complejidad de infraestructura; JWT + consulta de rol cubre el caso de práctica sin sesiones.

### Calidad

- **Solo pruebas unitarias con mocks:** rápidas, pero no detectan problemas de versionado, filtros ni conexión real a PostgreSQL.
- **Solo e2e:** lentas y con menor aislamiento para reglas de negocio.

Se combinaron ambas: unitarias para reglas y e2e para el flujo HTTP/GraphQL real.

### Operación

- **`synchronize: true` siempre:** cómodo, pero peligroso en producción (puede borrar columnas).
- **Migraciones manuales:** seguras, pero dependen de que alguien las ejecute.

Se usa sincronización solo en desarrollo/pruebas y migraciones automáticas en producción.

## Consecuencias

- **Positivas:** permisos verificables, errores uniformes, CI reproducible con PostgreSQL real, despliegue de práctica en un comando y documentación Swagger/GraphQL.
- **Costes:** una consulta extra por petición autenticada, dos rutas de creación de esquema (sincronización en dev, migración en prod) y necesidad de mantener la migración alineada con las entidades.
- **Riesgos controlados:** el `JWT_SECRET` es obligatorio y de mínimo 32 caracteres; CORS se configura por variable; el contenedor corre como `node`, no como root.
