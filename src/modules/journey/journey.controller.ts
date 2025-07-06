import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JourneyService } from './journey.service';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('Journey')
//@ApiBearerAuth()
//@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('journeys')
export class JourneyController {
  constructor(private readonly service: JourneyService) {}

  @Post(':assignment_id')
  @ApiOperation({ summary: 'Crear un nuevo Journey para un Assignment' })
  @ApiResponse({
    status: 201,
    description: 'Journey creado exitosamente',
    schema: {
      example: {
        journey_id: 1,
        start_time: '2024-05-26T12:00:00Z',
        status: 'IN_PROGRESS',
        assignment: { assignment_id: 42 },
      },
    },
  })
  createJourney(@Param('assignment_id', ParseIntPipe) assignment_id: number) {
    return this.service.createJourney(assignment_id);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los Journey' })
  @ApiResponse({ status: 200, description: 'Lista de journeys' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un Journey por ID' })
  @ApiResponse({ status: 200, description: 'Journey encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':journey_id/status')
  @ApiOperation({ summary: 'Actualizar el estado o tiempo del Journey' })
  @ApiResponse({
    status: 200,
    description: 'Journey actualizado correctamente',
  })
  updateJourneyStatus(
    @Param('journey_id', ParseIntPipe) journey_id: number,
    @Body() dto: UpdateJourneyDto,
  ) {
    return this.service.updateJourneyStatus(journey_id, dto);
  }
}
