import { forwardRef, Module } from '@nestjs/common';
import { JourneysService } from './journeys.service';
import { JourneysController } from './journeys.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Journeys } from 'src/database/entities/journeys.entity';
import { JourneyRouteModule } from '../journey-route/journey-route.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Journeys]),
    forwardRef(() => JourneyRouteModule),
  ],
  controllers: [JourneysController],
  providers: [JourneysService],
  exports: [JourneysService],
})
export class JourneysModule {}
