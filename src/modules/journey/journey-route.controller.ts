import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { JourneyService } from './journey.service';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';
import { UpdateVisitedDto } from './dto/update-journey-route.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Journey-Routes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('journeys/routes')
export class JourneyRouteController {
  constructor(private readonly service: JourneyService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Agregar ruta a journey',
    description: 'Añade una ruta a la secuencia de un journey existente',
  })
  @ApiParam({
    name: 'journey_id',
    description: 'ID del journey',
    type: Number,
    example: 2,
  })
  @ApiBody({
    type: CreateJourneyRouteDto,
    examples: {
      example1: {
        summary: 'Ruta estándar',
        value: {
          route_id: 5,
          sequence: 1,
          isForward: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Ruta agregada al journey',
    schema: {
      example: {
        id: 1,
        journey_id: 2,
        route_id: 5,
        sequence: 1,
        visited: false,
        isForward: true,
        created_at: '2025-05-20T08:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Journey o ruta no encontrada' })
  @ApiResponse({
    status: 409,
    description: 'La ruta ya existe en el journey',
  })
  create(
    @Param('journey_id', ParseIntPipe) journey_id: number,
    @Body() dto: CreateJourneyRouteDto,
  ) {
    return this.service.createJourneyRoute({ ...dto, journey_id });
  }

  @Get(':journey_id')
  @ApiOperation({
    summary: 'Listar rutas del journey',
    description: 'Obtiene todas las rutas asociadas a un journey específico',
  })
  @ApiParam({
    name: 'journey_id',
    description: 'ID del journey',
    type: Number,
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de rutas del journey',
    schema: {
      example: [
        {
          id: 1,
          sequence: 1,
          visited: false,
          visited_at: null,
          isForward: true,
          route: {
            route_id: 5,
            origin: { name: 'Sucursal Quito' },
            destination: { name: 'Sucursal Guayaquil' },
            distance_km: 15.8,
          },
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Journey no encontrado' })
  findByJourney(@Param('journey_id', ParseIntPipe) journey_id: number) {
    return this.service.findJourneyRoutesByJourney(journey_id);
  }

  @Roles('admin')
  @Patch(':route_id/visited')
  @ApiOperation({
    summary: 'Marcar ruta como visitada',
    description: 'Actualiza el estado de visita de una ruta en el journey',
  })
  @ApiParam({
    name: 'journey_id',
    description: 'ID del journey',
    type: Number,
    example: 2,
  })
  @ApiParam({
    name: 'route_id',
    description: 'ID de la relación journey-route',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdateVisitedDto,
    examples: {
      example1: {
        summary: 'Marcar como visitada',
        value: {
          visited: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Estado de visita actualizado',
    schema: {
      example: {
        id: 1,
        visited: true,
        visited_at: '2025-05-20T10:30:00Z',
        updatedAt: '2025-05-20T10:30:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Relación no encontrada' })
  updateVisited(
    @Param('route_id', ParseIntPipe) id: number,
    @Body() dto: UpdateVisitedDto,
  ) {
    return this.service.updateJourneyRouteVisited(id, dto);
  }

  @Roles('admin')
  @Delete(':route_id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Eliminar ruta del journey',
    description: 'Remueve una ruta de la secuencia del journey',
  })
  @ApiParam({
    name: 'journey_id',
    description: 'ID del journey',
    type: Number,
    example: 2,
  })
  @ApiParam({
    name: 'route_id',
    description: 'ID de la relación journey-route',
    type: Number,
    example: 1,
  })
  @ApiResponse({ status: 204, description: 'Ruta eliminada del journey' })
  @ApiResponse({ status: 404, description: 'Relación no encontrada' })
  @ApiResponse({
    status: 400,
    description: 'No se puede eliminar (ya fue visitada)',
  })
  remove(@Param('route_id', ParseIntPipe) id: number) {
    return this.service.removeJourneyRoute(id);
  }
}
