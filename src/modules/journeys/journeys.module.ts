import { forwardRef, Module } from '@nestjs/common';
import { JourneysService } from './journeys.service';
import { JourneysController } from './journeys.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Journeys } from 'src/database/entities/journeys.entity';
import { Route } from 'src/database/entities/route.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { RouteModule } from '../route/route.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Journeys, JourneyRoute, Route]),
    forwardRef(() => RouteModule),
  ],
  controllers: [JourneysController],
  providers: [JourneysService],
  exports: [JourneysService],
})
export class JourneysModule {}
