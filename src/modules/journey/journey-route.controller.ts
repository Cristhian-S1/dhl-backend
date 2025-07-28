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
@Roles('admin','courier')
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
        journey_id: 2,
        assignment: {
          assignment_id: 5,
          van: {
            van_id: 5,
            license_plate: 'GHI-7890',
            model: 'Fiat Ducato 2022',
            capacity: 1550,
            volumen_capacity: 12,
            isInUse: false,
            isActive: true,
          },
          branch: {
            branch_id: 5,
            name: 'Sucursal Bajío León',
            address: 'Blvd. Adolfo López Mateos 1817, León',
            country: 'México',
            open_time: '08:00:00',
            close_time: '19:00:00',
            isActive: true,
          },
          status: 'pending',
          created_at: '2025-07-27T23:51:24.000Z',
          completed_at: null,
          packages: [
            {
              package_id: 13,
              tracking_number: 'TRK1000000012',
              weight: 0.92,
              height: 28.38,
              length: 55.47,
              status: 'pending',
              origin_branch: {
                branch_id: 5,
                name: 'Sucursal Bajío León',
                address: 'Blvd. Adolfo López Mateos 1817, León',
                country: 'México',
                open_time: '08:00:00',
                close_time: '19:00:00',
                isActive: true,
              },
              destination_branch: {
                branch_id: 9,
                name: 'Sucursal Occidente Puebla',
                address: 'Av. 11 Sur 3305, Puebla',
                country: 'México',
                open_time: '09:00:00',
                close_time: '17:00:00',
                isActive: true,
              },
            },
            {
              package_id: 48,
              tracking_number: 'TRK1000000047',
              weight: 0.76,
              height: 32.65,
              length: 47.45,
              status: 'pending',
              origin_branch: {
                branch_id: 5,
                name: 'Sucursal Bajío León',
                address: 'Blvd. Adolfo López Mateos 1817, León',
                country: 'México',
                open_time: '08:00:00',
                close_time: '19:00:00',
                isActive: true,
              },
              destination_branch: {
                branch_id: 4,
                name: 'Sucursal Sur Mérida',
                address: 'Calle 60 299, Mérida',
                country: 'México',
                open_time: '08:30:00',
                close_time: '17:30:00',
                isActive: true,
              },
            },
          ],
          journey: null,
        },
        start_time: '2025-07-28T00:36:50.475Z',
        end_time: null,
        status: 'in progress',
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
          route: {
            route_id: 3,
            status: 'blocked',
            traffic_pattern: 'ligero',
            weather_condition: 'soleado',
            distance_km: 1250.7,
            estimed_time: '14:20:00',
            isActive: true,
          },
          sequence: 1,
          visited: false,
          visited_at: null,
          isForward: true,
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Journey no encontrado' })
  findByJourney(@Param('journey_id', ParseIntPipe) journey_id: number) {
    return this.service.findJourneyRoutesByJourney(journey_id);
  }

  @Roles('admin','courier')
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
        journey: {
          journey_id: 1,
          assignment: {
            assignment_id: 2,
            status: 'in progress',
            created_at: '2025-07-28T02:01:31.000Z',
            completed_at: null,
          },
          start_time: '2025-07-28T02:01:31.000Z',
          end_time: null,
          status: 'in progress',
        },
        route: {
          route_id: 3,
          origin: {
            branch_id: 2,
            name: 'Sucursal Norte Monterrey',
            address: 'Av. Constitución 2500 Pte, Monterrey',
            country: 'México',
            open_time: '07:30:00',
            close_time: '19:30:00',
            isActive: true,
          },
          destination: {
            branch_id: 4,
            name: 'Sucursal Sur Mérida',
            address: 'Calle 60 299, Mérida',
            country: 'México',
            open_time: '08:30:00',
            close_time: '17:30:00',
            isActive: true,
          },
          status: 'blocked',
          traffic_pattern: 'ligero',
          weather_condition: 'soleado',
          distance_km: 1250.7,
          estimed_time: '14:20:00',
          isActive: true,
        },
        sequence: 1,
        visited: true,
        visited_at: '2025-07-28T02:12:00.500Z',
        isForward: true,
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
