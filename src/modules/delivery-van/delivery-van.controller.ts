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
} from '@nestjs/common';
import { DeliveryVanService } from './delivery-van.service';
import { CreateDeliveryVanDto } from './dto/create-delivery-van.dto';
import { UpdateDeliveryVanDto } from './dto/update-delivery-van.dto';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Delivery Vans')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('delivery-van')
export class DeliveryVanController {
  constructor(private readonly deliveryVanService: DeliveryVanService) {}

  @Roles('admin')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar nueva van',
    description: 'Crea un nuevo vehículo de reparto en el sistema',
  })
  @ApiBody({
    type: CreateDeliveryVanDto,
    examples: {
      example1: {
        summary: 'Van estándar',
        value: {
          license_plate: 'ABC-1234',
          model: 'Ford Transit 2025',
          capacity: 1500,
          volumen_capacity: 12.5,
          branch_id: 3,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Van creada exitosamente',
    schema: {
      example: {
        van_id: 6,
        license_plate: 'ABWC-1234',
        model: 'Ford Transit 2025',
        capacity: 1500,
        volumen_capacity: 12.5,
        branch: {
          branch_id: 3,
          name: 'Sucursal Pacífico Guadalajara',
          address: 'Av. Vallarta 3950, Guadalajara',
          country: 'México',
          open_time: '09:00:00',
          close_time: '18:00:00',
          isActive: true,
        },
        isInUse: false,
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  @ApiResponse({ status: 409, description: 'La placa ya está registrada' })
  @ApiConflictResponse({ description: 'Ya existe una van con esa placa' })
  @ApiNotFoundResponse({ description: 'La sucursal no existe o está inactiva' })
  @ApiBadRequestResponse({ description: 'Datos inválidos en la solicitud' })
  @ApiUnauthorizedResponse({ description: 'Token no proporcionado o inválido' })
  @ApiForbiddenResponse({ description: 'Acceso denegado por rol' })
  async create(@Body() dto: CreateDeliveryVanDto) {
    return this.deliveryVanService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar vans activas',
    description: 'Obtiene todas las vans de reparto activas en el sistema',
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de vans activas',
    schema: {
      example: {
        van_id: 1,
        license_plate: 'ABC-1234',
        model: 'Ford Transit 2023',
        capacity: 1500,
        volumen_capacity: 12.5,
        branch: {
          branch_id: 1,
          name: 'Sucursal Central CDMX',
          address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
          country: 'México',
          open_time: '08:00:00',
          close_time: '20:00:00',
          isActive: true,
        },
        isInUse: false,
        isActive: true,
      },
    },
  })
  async findAll() {
    return this.deliveryVanService.findAll();
  }

  @Get('branch/:branch_id')
  @ApiOperation({
    summary: 'Vans por sucursal',
    description: 'Obtiene las vans asignadas a una sucursal específica',
  })
  @ApiParam({
    name: 'branch_id',
    description: 'ID de la sucursal',
    type: Number,
    example: 3,
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de vans de la sucursal',
    schema: {
      example: [
        {
          van_id: 3,
          license_plate: 'JKL-9012',
          model: 'Renault Master 2023',
          capacity: 1400,
          volumen_capacity: 11.8,
          branch: {
            branch_id: 3,
            name: 'Sucursal Pacífico Guadalajara',
            address: 'Av. Vallarta 3950, Guadalajara',
            country: 'México',
            open_time: '09:00:00',
            close_time: '18:00:00',
            isActive: true,
          },
          isInUse: false,
          isActive: true,
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  @ApiNotFoundResponse({ description: 'Sucursal no encontrada o inactiva' })
  async findByBranch(@Param('branch_id', ParseIntPipe) branch_id: number) {
    return this.deliveryVanService.findByBranch(branch_id);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener van por ID',
    description: 'Obtiene los detalles completos de una van específica',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la van',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles de la van',
    schema: {
      example: {
        van_id: 1,
        license_plate: 'ABC-1234',
        model: 'Ford Transit 2023',
        capacity: 1500,
        volumen_capacity: 12.5,
        branch: {
          branch_id: 1,
          name: 'Sucursal Central CDMX',
          address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
          country: 'México',
          open_time: '08:00:00',
          close_time: '20:00:00',
          isActive: true,
        },
        isInUse: false,
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Van no encontrada' })
  @ApiNotFoundResponse({ description: 'Van no encontrada' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryVanService.findOne(id);
  }

  @Roles('admin')
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar van',
    description: 'Actualiza los datos de una van existente',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la van',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdateDeliveryVanDto,
    examples: {
      example1: {
        summary: 'Actualizar capacidad',
        value: {
          capacity: 1800,
          isInUse: true,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Van actualizada',
    schema: {
      example: {
        van_id: 1,
        license_plate: 'ABC-1234',
        model: 'Ford Transit 2023',
        capacity: 1800,
        volumen_capacity: 12.5,
        branch: {
          branch_id: 1,
          name: 'Sucursal Central CDMX',
          address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
          country: 'México',
          open_time: '08:00:00',
          close_time: '20:00:00',
          isActive: true,
        },
        isInUse: true,
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Van no encontrada' })
  @ApiResponse({
    status: 400,
    description: 'No se puede modificar en estado actual',
  })
  @ApiNotFoundResponse({ description: 'Van o sucursal no encontrada' })
  @ApiBadRequestResponse({ description: 'Datos inválidos en la solicitud' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeliveryVanDto,
  ) {
    return this.deliveryVanService.update(id, dto);
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Desactivar van',
    description: 'Realiza un soft delete de la van (marca como inactiva)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la van',
    type: Number,
    example: 1,
  })
  @ApiResponse({ status: 204, description: 'Van desactivada' })
  @ApiResponse({ status: 404, description: 'Van no encontrada' })
  @ApiResponse({
    status: 400,
    description:
      'No se puede desactivar (está en uso o tiene asignaciones activas)',
  })
  @ApiNotFoundResponse({ description: 'Van no encontrada o ya inactiva' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryVanService.remove(id);
  }
}
