import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { RouteModule } from './modules/route/route.module';

@Module({
  imports: [DatabaseModule, ConfigModule, AuthModule, RouteModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
