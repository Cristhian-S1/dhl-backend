/* eslint-disable prettier/prettier */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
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

  //Documentacion
  const config = new DocumentBuilder()
    .setTitle('API de DHL Express')
    .setDescription('La documentación de la API de DHL')
    .setVersion('1.0')
    .addBearerAuth() // Si usas JWT
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
