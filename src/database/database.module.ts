/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const db = configService.get('database');
        return {
          type: db.type,
          host: db.host,
          port: db.port,
          username: db.username,
          password: db.password,
          database: db.name,
          entities: [join(process.cwd(), 'dist/**/*.entity.{ts,js}')], //Cargar las entidades
          synchronize: true, // Solo en desarrollo y crea las tablas
          autoLoadEntities: true,
          logging: true, //Crea las tablas
        };
      },
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
