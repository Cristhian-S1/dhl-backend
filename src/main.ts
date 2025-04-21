/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Necesario para conversión de tipos
      transformOptions: {
        enableImplicitConversion: true, // Complementa la conversión
      },
      whitelist: true, // Recomendado para seguridad
      forbidNonWhitelisted: true, // Recomendado para validación estricta
    }),
  );

  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
