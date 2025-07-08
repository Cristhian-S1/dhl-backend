import { forwardRef, Module } from '@nestjs/common';
import { JourneyService } from './journey.service';
import { JourneyController } from './journey.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Journey } from 'src/database/entities/journey.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { Route } from 'src/database/entities/route.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { JourneyRouteController } from './journey-route.controller';
import { Package } from 'src/database/entities/package.entity';
import { PackageHistory } from 'src/database/entities/package-history.entity';
import { ListAssignmentModule } from '../list-assignment/list-assignment.module';
import { HistoryPackageModule } from '../history-package/history-package.module';
import { OptimizerModule } from '../optimizer/optimizer.module';
import { RouteModule } from '../route/route.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Journey,
      JourneyRoute,
      Route,
      ListAssignment,
      Package,
      PackageHistory,
    ]),
    forwardRef(() => ListAssignmentModule),
    forwardRef(() => RouteModule),
    HistoryPackageModule,
    OptimizerModule,
  ],
  controllers: [JourneyController, JourneyRouteController],
  providers: [JourneyService],
  exports: [JourneyService],
})
export class JourneyModule {}
