import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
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

  const config = new DocumentBuilder()
    .setTitle('API de DHL Express')
    .setDescription('La documentación de la API de DHL')
    .setVersion('1.0')
    .addBearerAuth() // Si usas JWT
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
