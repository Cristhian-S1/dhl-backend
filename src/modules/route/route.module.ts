import { forwardRef, Module } from '@nestjs/common';
import { RouteService } from './route.service';
import { RouteController } from './route.controller';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { Journeys } from 'src/database/entities/journeys.entity';
import { JourneysModule } from '../journeys/journeys.module';
import { JourneyRouteModule } from '../journey-route/journey-route.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Route, Branch, JourneyRoute]),
    forwardRef(() => JourneysModule),
    forwardRef(() => JourneyRouteModule),
  ],
  controllers: [RouteController],
  providers: [RouteService],
  exports: [RouteService],
})
export class RouteModule {}
