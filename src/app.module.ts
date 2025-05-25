
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { PackageModule } from './modules/package/package.module';
import { BranchModule } from './modules/branch/branch.module';
import { RouteModule } from './modules/route/route.module';
import { UsersModule } from './modules/users/users.module';
import { PackageAssignmentModule } from './modules/package-assignment/package-assignment.module';
import { DeliveryVanModule } from './modules/delivery-van/delivery-van.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    AuthModule,
    PackageModule,
    BranchModule,
    RouteModule,
    UsersModule,
    PackageAssignmentModule,
    DeliveryVanModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
