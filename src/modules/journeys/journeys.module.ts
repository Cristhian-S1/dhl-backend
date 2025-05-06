import { forwardRef, Module } from '@nestjs/common';
import { JourneysService } from './journeys.service';
import { JourneysController } from './journeys.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Journeys } from 'src/database/entities/journeys.entity';
import { JourneyRouteModule } from '../journey-route/journey-route.module';
import { Route } from 'src/database/entities/route.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Journeys, Route]),

    forwardRef(() => JourneyRouteModule),
  ],
  controllers: [JourneysController],
  providers: [JourneysService],
  exports: [JourneysService],
})
export class JourneysModule {}
