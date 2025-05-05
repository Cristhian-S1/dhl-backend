import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { JourneyRouteService } from './journey-route.service';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';
import { UpdateJourneyRouteDto } from './dto/update-journey-route.dto';
import { JourneyRoute } from 'dist/database/entities/journey-route.entity';

@Controller('journey-route')
export class JourneyRouteController {
  constructor(private readonly journeyRouteService: JourneyRouteService) {}

  @Post()
  create(@Body() createJourneyRouteDto: CreateJourneyRouteDto) {
    return this.journeyRouteService.postTmp(createJourneyRouteDto);
  }

  @Get()
  findAll() {
    return this.journeyRouteService.findAll();
  }

  @Get(':journey_route_id/:journeys_id/:assignment_id/:couriers_id')
  findOne(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ): Promise<JourneyRoute> {
    return this.journeyRouteService.findOne(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  @Patch(':journey_route_id/:journeys_id/:assignment_id/:couriers_id')
  update(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
    @Body() updateDto: UpdateJourneyRouteDto,
  ): Promise<JourneyRoute> {
    return this.journeyRouteService.update(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
      updateDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.journeyRouteService.remove(+id);
  }
}
