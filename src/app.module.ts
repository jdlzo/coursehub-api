import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { WelcomeService } from './welcome.service.js';
import { WelcomeController } from './welcome.controller.js';
import { HealthController } from './health.controller.js';
import { CoursesModule } from './courses/courses.module.js';
import { MatriculaModule } from './matricula/matricula.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsModule } from './students/students.module.js';
import Joi from 'joi';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ThrottlerModule } from '@nestjs/throttler';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware.js';
import type { Request } from 'express';
import { InitialSchema1700000000000 } from './database/migrations/1700000000000-InitialSchema.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'test', 'production')
          .default('development'),
        PORT: Joi.number().port().default(4000),
        CORS_ORIGIN: Joi.string().optional(),
        DATABASE_HOST: Joi.string().required(),
        DATABASE_PORT: Joi.number().port().default(5432),
        DATABASE_NAME: Joi.string().required(),
        DATABASE_USER: Joi.string().required(),
        DATABASE_PASSWORD: Joi.string().allow('').required(),
        JWT_SECRET: Joi.string().min(32).required(),
        JWT_EXPIRES_IN: Joi.string().default('15m'),
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isProduction = config.get<string>('NODE_ENV') === 'production';

        return {
          type: 'postgres',
          host: config.getOrThrow<string>('DATABASE_HOST'),
          port: Number(config.getOrThrow<number>('DATABASE_PORT')),
          username: config.getOrThrow<string>('DATABASE_USER'),
          password: config.getOrThrow<string>('DATABASE_PASSWORD'),
          database: config.getOrThrow<string>('DATABASE_NAME'),
          autoLoadEntities: true,
          // Desarrollo y pruebas crean el esquema desde las entidades.
          // Producción aplica migraciones versionadas al arrancar.
          synchronize: !isProduction,
          migrations: [InitialSchema1700000000000],
          migrationsRun: isProduction,
        };
      },
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isProduction = config.get<string>('NODE_ENV') === 'production';

        return {
          autoSchemaFile: true,
          sortSchema: true,
          playground: !isProduction,
          introspection: !isProduction,
          context: ({ req }: { req: Request }) => ({ req }),
          formatError: (formattedError) => ({
            ...formattedError,
            extensions: {
              ...formattedError.extensions,
              code:
                formattedError.extensions?.code ?? 'INTERNAL_SERVER_ERROR',
            },
          }),
        };
      },
    }),
    CoursesModule,
    StudentsModule,
    MatriculaModule,
    UsersModule,
    AuthModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }]),
  ],
  controllers: [
    AppController,
    WelcomeController,
    HealthController,
  ],
  providers: [AppService, WelcomeService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
