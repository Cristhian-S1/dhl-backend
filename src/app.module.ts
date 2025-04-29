/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { PackageModule } from './modules/package/package.module';
import { BranchModule } from './modules/branch/branch.module';

@Module({
  imports: [DatabaseModule, ConfigModule, AuthModule, PackageModule, BranchModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
