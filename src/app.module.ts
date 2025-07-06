import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CouriersModule } from './modules/couriers/couriers.module';
import { BranchModule } from './modules/branch/branch.module';
import { RouteModule } from './modules/route/route.module';
import { JourneyModule } from './modules/journey/journey.module';
import { DeliveryVanModule } from './modules/delivery-van/delivery-van.module';
import { ListAssignmentModule } from './modules/list-assignment/list-assignment.module';
import { PackageModule } from './modules/package/package.module';
import { HistoryPackageModule } from './modules/history-package/history-package.module';
import { NotificationModule } from './modules/notification/notification.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    AuthModule,
    UsersModule,
    CouriersModule,
    BranchModule,
    RouteModule,
    JourneyModule,
    DeliveryVanModule,
    ListAssignmentModule,
    PackageModule,
    HistoryPackageModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
