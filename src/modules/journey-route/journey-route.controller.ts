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

@Controller('journey-route')
export class JourneyRouteController {
  constructor(private readonly journeyRouteService: JourneyRouteService) {}

  @Post()
  create(@Body() createJourneyRouteDto: CreateJourneyRouteDto) {
    return this.journeyRouteService.createMultipleForManualEntry(
      createJourneyRouteDto,
    );
  }

  @Get()
  findAll() {
    return this.journeyRouteService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.journeyRouteService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateJourneyRouteDto: UpdateJourneyRouteDto,
  ) {
    return this.journeyRouteService.update(+id, updateJourneyRouteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.journeyRouteService.remove(+id);
  }
}
