import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpErrorFilter } from './common/filters/http-error.filter.js';
import { TimingInterceptor } from './common/interceptors/timing.interceptor.js';

/**
 * Configuración compartida entre `main.ts` y las pruebas e2e para que ambas
 * arranquen la aplicación con exactamente las mismas reglas.
 */
export function configureApp(app: INestApplication): INestApplication {
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = app.get(ConfigService);
  const corsOrigin = config.get<string>('CORS_ORIGIN');

  app.enableCors({
    origin: corsOrigin
      ? corsOrigin.split(',').map((origin) => origin.trim())
      : true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalFilters(new HttpErrorFilter());
  app.useGlobalInterceptors(new TimingInterceptor());
  app.enableShutdownHooks();

  return app;
}

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('CourseHub API')
    .setDescription(
      'API de gestión de cursos, estudiantes y matrículas. Incluye autenticación JWT, ' +
        'versionado por URI, GraphQL y un formato de error uniforme.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT obtenido en POST /v1/auth/login',
      },
      'bearer',
    )
    .addTag('Auth', 'Registro, login y perfil autenticado')
    .addTag('Courses', 'Cursos disponibles')
    .addTag('Students', 'Estudiantes')
    .addTag('Enrollments', 'Matrículas de estudiantes en cursos')
    .addTag('Health', 'Estado del servicio')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
}
