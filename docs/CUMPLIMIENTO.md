# Cumplimiento de la checklist de la última sesión

| # | Requisito | Evidencia |
| - | --------- | --------- |
| 1 | Repositorio con instrucciones de instalación, ejecución, pruebas y configuración | `README.md`: requisitos, tabla de variables, instalación, ejecución, pruebas, Docker y API. |
| 2 | API documentada, protegida y con comportamiento de error consistente | Swagger en `/api` con Bearer y tags (`src/app.setup.ts`); guards JWT/roles en escrituras; `HttpErrorFilter` con formato único; `formatError` en GraphQL. |
| 3 | Pruebas unitarias y e2e relevantes; automatización de verificaciones | `src/**/*.spec.ts` + `test/app.e2e-spec.ts`; `.github/workflows/quality.yml` con PostgreSQL, lint, unitarias, e2e y build. |
| 4 | Imagen o procedimiento reproducible de ejecución y despliegue de práctica | `Dockerfile` multi-stage, `docker-compose.yml` con PostgreSQL, healthcheck y migración inicial en `src/database/migrations`. |
| 5 | Demostración del flujo principal y de la extensión elegida | Sección “Flujo de demostración” del README y colección `docs/demo.http` (registro, login, cursos, GraphQL). |
| 6 | Defensa de una decisión de arquitectura, seguridad, calidad y operación | `docs/adr/0001-decisiones-arquitectura-seguridad-calidad-operacion.md`. |

## Verificación rápida

```bash
npm ci
npm run lint
npm test
npm run test:e2e   # requiere DATABASE_* y PostgreSQL
npm run build
docker compose up --build
```

## Endpoints de referencia

- `GET /health`
- `POST /v1/auth/register`, `POST /v1/auth/login`, `GET /v1/auth/me`
- `GET /v1/courses`, `GET /v1/courses/:id`, `POST /v1/courses`, `PATCH /v1/courses/:id`, `DELETE /v1/courses/:id`
- `GET/POST/PATCH/DELETE /v1/students`
- `GET/POST/PATCH/DELETE /v1/matriculas`
- `POST /graphql`
