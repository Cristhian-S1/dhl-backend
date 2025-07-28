import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { JourneyService } from './journey.service';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Journey')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin','courier')
@Controller('journeys')
export class JourneyController {
  constructor(private readonly service: JourneyService) {}

  @Post(':assignment_id')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Iniciar journey',
    description: 'Crea un nuevo journey para una asignación existente',
  })
  @ApiParam({
    name: 'assignment_id',
    description: 'ID de la asignación',
    type: Number,
    example: 5,
  })
  @ApiResponse({
    status: 201,
    description: 'Journey creado exitosamente',
    schema: {
      example: {
        journey_id: 1,
        start_time: '2025-05-20T08:00:00Z',
        status: 'in_progress',
        assignment: { assignment_id: 5 },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  @ApiResponse({
    status: 400,
    description: 'La asignación ya tiene un journey activo',
  })
  createJourney(@Param('assignment_id', ParseIntPipe) assignment_id: number) {
    return this.service.createJourney(assignment_id);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar journeys',
    description: 'Obtiene todos los journeys en el sistema',
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de journeys',
    schema: {
      example: {
        journey_id: 1,
        assignment: {
          assignment_id: 2,
          status: 'in progress',
          created_at: '2025-07-28T00:34:21.000Z',
          completed_at: null,
        },
        start_time: '2025-07-28T00:34:21.000Z',
        end_time: null,
        status: 'in progress',
        journeyRoutes: [
          {
            id: 1,
            sequence: 1,
            visited: false,
            visited_at: null,
            isForward: true,
          },
          {
            id: 8,
            sequence: 8,
            visited: false,
            visited_at: null,
            isForward: true,
          },
        ],
      },
    },
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener journey por ID',
    description: 'Obtiene los detalles completos de un journey',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del journey',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles del journey',
    schema: {
      example: {
        journey_id: 1,
        assignment: {
          assignment_id: 2,
          status: 'in progress',
          created_at: '2025-07-28T00:34:21.000Z',
          completed_at: null,
        },
        start_time: '2025-07-28T00:34:21.000Z',
        end_time: null,
        status: 'in progress',
        journeyRoutes: [
          {
            id: 1,
            sequence: 1,
            visited: false,
            visited_at: null,
            isForward: true,
          },
          {
            id: 2,
            sequence: 2,
            visited: false,
            visited_at: null,
            isForward: true,
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Journey no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':journey_id/status')
  @ApiOperation({
    summary: 'Actualizar estado del journey',
    description: 'Actualiza el estado de un journey (ej: completado)',
  })
  @ApiParam({
    name: 'journey_id',
    description: 'ID del journey',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdateJourneyDto,
    examples: {
      example1: {
        summary: 'Completar journey',
        value: {
          status: 'completed',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Journey actualizado',
    schema: {
      example: {
        journey_id: 1,
        start_time: '2025-07-28T02:01:31.000Z',
        end_time: null,
        status: 'in progress',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Journey no encontrado' })
  @ApiResponse({ status: 400, description: 'Transición de estado inválida' })
  updateJourneyStatus(
    @Param('journey_id', ParseIntPipe) journey_id: number,
    @Body() dto: UpdateJourneyDto,
  ) {
    return this.service.updateJourneyStatus(journey_id, dto);
  }
}
