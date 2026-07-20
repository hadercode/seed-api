import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilita el ValidationPipe global para filtrado, sanitización y validación automática
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina automáticamente propiedades no definidas en los DTOs (Prevención de Mass Assignment)
      forbidNonWhitelisted: true, // Lanza error si se envían campos desconocidos o maliciosos
      transform: true, // Convierte tipos automáticamente según la definición del DTO
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
