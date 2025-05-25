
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
import { HistoryPackageModule } from './modules/history-package/history-package.module';
import { JourneysModule } from './modules/journeys/journeys.module';
import { PackageAssignmentModule } from './modules/package-assignment/package-assignment.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    AuthModule,
    PackageModule,
    BranchModule,
    RouteModule,
    UsersModule,
    JourneysModule,
    HistoryPackageModule,
    PackageAssignmentModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
