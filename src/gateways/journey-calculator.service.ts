// src/gateway/journey-recalculator.service.ts
import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { Route } from 'src/database/entities/route.entity';
import { JourneysService } from 'src/modules/journeys/journeys.service';

@Injectable()
export class JourneyCalculatorService {
  constructor(
    @InjectRepository(JourneyRoute)
    private readonly jrRepo: Repository<JourneyRoute>,

    @InjectRepository(Route)
    private readonly routeRepo: Repository<Route>,

    @Inject(forwardRef(() => JourneysService))
    private readonly journeysService: JourneysService,
  ) {}

  async recalculateAllActiveJourneys(): Promise<void> {
    const activeJourneys = await this.journeysService.findAllActive();

    for (const journey of activeJourneys) {
      try {
      } catch (error) {
        console.error(
          `Error recalculando journey ${journey.journeys_id}:`,
          error,
        );
      }
    }
  }

  async recalculateAffectedJourneys(routeId: number): Promise<void> {}
}
