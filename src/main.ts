import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Habilitar trust proxy para extraer correctamente la IP detrás de Nginx / Cloudflare / Load Balancers
  const expressApp = app.getHttpAdapter().getInstance() as {
    set?: (key: string, value: boolean) => void;
  };
  if (expressApp && typeof expressApp.set === 'function') {
    expressApp.set('trust proxy', true);
  }

  // Protección de Cabeceras HTTP con Helmet
  app.use(
    helmet({
      contentSecurityPolicy: false, // Permitir Swagger UI
      crossOriginEmbedderPolicy: false,
    }),
  );

  // Restricción de tamaño máximo del cuerpo HTTP (Prevención de ataques DoS por Payload Bombing)
  app.use(json({ limit: '10kb' }));
  app.use(urlencoded({ extended: true, limit: '10kb' }));

  // Configuración de CORS Restrictivo
  const allowedOrigins = configService.get<string>(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:3000,http://localhost:5173',
  );
  app.enableCors({
    origin: allowedOrigins.split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Habilita el ValidationPipe global para filtrado, sanitización y validación automática
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina automáticamente propiedades no definidas en los DTOs (Prevención de Mass Assignment)
      forbidNonWhitelisted: true, // Lanza error si se envían campos desconocidos o maliciosos
      transform: true, // Convierte tipos automáticamente según la definición del DTO
    }),
  );

  // Configuración de Swagger / OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Seed API')
    .setDescription(
      'Documentación interactiva de REST API (Clean Architecture & DDD)',
    )
    .setVersion('0.1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT Auth',
        description: 'Ingresa tu JWT Access Token',
        in: 'header',
      },
      'bearer-jwt',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
