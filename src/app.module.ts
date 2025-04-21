/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from './config/config.module';
import { UsuarioModule } from './modules/usuario/usuario.module';
@Module({
  imports: [DatabaseModule, ConfigModule, UsuarioModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
