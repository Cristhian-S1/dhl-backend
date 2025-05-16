// src/gateway/gateway.module.ts
import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JourneyCalculatorService } from './journey-calculator.service';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { Route } from 'src/database/entities/route.entity';
import { JourneysModule } from 'src/modules/journeys/journeys.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([JourneyRoute, Route]),
    forwardRef(() => JourneysModule),
  ],
  providers: [JourneyCalculatorService],
  exports: [JourneyCalculatorService],
})
export class GatewayModule {}
