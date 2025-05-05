import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { JourneysService } from './journeys.service';
import { CreateJourneyDto } from './dto/create-journey.dto';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { Journeys } from 'dist/database/entities/journeys.entity';

@Controller('journeys')
export class JourneysController {
  constructor(private readonly journeysService: JourneysService) {}

  @Post()
  create(@Body() createJourneyDto: CreateJourneyDto) {
    return this.journeysService.create(createJourneyDto);
  }

  @Get()
  findAll() {
    return this.journeysService.findAll();
  }

  @Get(':journeys_id/:assignment_id/:couriers_id')
  findOne(
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ): Promise<Journeys> {
    return this.journeysService.findOne(
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  @Patch(':journeys_id/:assignment_id/:couriers_id')
  update(
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
    @Body() updateJourneyDto: UpdateJourneyDto,
  ) {
    return this.journeysService.update(
      journeys_id,
      assignment_id,
      couriers_id,
      updateJourneyDto,
    );
  }

  @Delete(':id')
  remove(@Param('id') journey_id: number) {
    return this.journeysService.remove(journey_id);
  }
}
