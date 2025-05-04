import { forwardRef, Module } from '@nestjs/common';
import { JourneyRouteService } from './journey-route.service';
import { JourneyRouteController } from './journey-route.controller';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Route } from 'src/database/entities/route.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { RouteModule } from '../route/route.module';
import { JourneysModule } from '../journeys/journeys.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([JourneyRoute, Route]),
    forwardRef(() => JourneysModule),
    forwardRef(() => RouteModule),
  ],
  controllers: [JourneyRouteController],
  providers: [JourneyRouteService],
  exports: [JourneyRouteService],
})
export class JourneyRouteModule {}
