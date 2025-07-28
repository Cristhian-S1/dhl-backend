import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { RouteService } from './route.service';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('Routes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('route')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Roles('admin')
  @Post()
  @UsePipes(new ValidationPipe())
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear ruta entre sucursales',
    description:
      'Registra una nueva ruta para el transporte de paquetes entre sucursales',
  })
  @ApiBody({
    type: CreateRouteDto,
    examples: {
      example1: {
        summary: 'Ruta estándar',
        value: {
          origin_id: 1,
          destination_id: 3,
          traffic_pattern: 'moderado',
          weather_condition: 'soleado',
          distance_km: 15.8,
          estimed_time: '01:15:00',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Ruta creada exitosamente',
    schema: {
      example: {
        route_id: 1,
        origin: { branch_id: 1, name: 'Sucursal Quito' },
        destination: { branch_id: 3, name: 'Sucursal Guayaquil' },
        distance_km: 15.8,
        status: 'active',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  @ApiResponse({ status: 409, description: 'La ruta ya existe' })
  create(@Body() createRouteDto: CreateRouteDto) {
    return this.routeService.create(createRouteDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar rutas activas',
    description: 'Obtiene todas las rutas activas en el sistema',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de rutas activas',
    schema: {
      example: [
        {
          route_id: 1,
          origin: { name: 'Sucursal Quito' },
          destination: { name: 'Sucursal Guayaquil' },
          distance_km: 15.8,
          estimed_time: '01:15:00',
          status: 'active',
        },
      ],
    },
  })
  findAll() {
    return this.routeService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener ruta por ID',
    description: 'Obtiene los detalles completos de una ruta específica',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la ruta',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles de la ruta',
    schema: {
      example: {
        route_id: 1,
        origin: {
          branch_id: 1,
          name: 'Sucursal Quito',
          address: 'Av. Amazonas N34-451',
        },
        destination: {
          branch_id: 3,
          name: 'Sucursal Guayaquil',
          address: 'Av. 9 de Octubre 100',
        },
        distance_km: 15.8,
        estimed_time: '01:15:00',
        traffic_pattern: 'moderado',
        weather_condition: 'soleado',
        status: 'active',
        created_at: '2025-05-01T08:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Ruta no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.routeService.findOne(id);
  }

  @Roles('admin')
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar ruta',
    description: 'Modifica los datos de una ruta existente',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la ruta',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdateRouteDto,
    examples: {
      example1: {
        summary: 'Actualizar condiciones',
        value: {
          traffic_pattern: 'pesado',
          weather_condition: 'lluvioso',
          estimed_time: '01:30:00',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Ruta actualizada',
    schema: {
      example: {
        route_id: 1,
        traffic_pattern: 'pesado',
        weather_condition: 'lluvioso',
        estimed_time: '01:30:00',
        updatedAt: '2025-05-20T14:30:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Ruta no encontrada' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRouteDto: UpdateRouteDto,
  ) {
    return this.routeService.update(id, updateRouteDto);
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Desactivar ruta',
    description: 'Realiza un soft delete de la ruta (marca como inactiva)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la ruta',
    type: Number,
    example: 1,
  })
  @ApiResponse({ status: 204, description: 'Ruta desactivada' })
  @ApiResponse({ status: 404, description: 'Ruta no encontrada' })
  @ApiResponse({
    status: 400,
    description: 'No se puede desactivar (está en uso)',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.routeService.remove(id);
  }
}
