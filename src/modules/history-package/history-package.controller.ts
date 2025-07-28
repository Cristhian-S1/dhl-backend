import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { HistoryPackageService } from './history-package.service';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreatePackageHistoryDto } from './dto/create-history-package.dto';
import { UpdatePackageHistoryDto } from './dto/update-history-package.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('Package History')
@Controller('history-package')
export class HistoryPackageController {
  constructor(private readonly historyPackageService: HistoryPackageService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'courier')
  @Post()
  @ApiOperation({
    summary: 'Crear registro de historial',
    description:
      'Crea un nuevo evento en el historial de seguimiento de un paquete',
  })
  @ApiBody({
    type: CreatePackageHistoryDto,
    description: 'Datos del evento histórico',
    examples: {
      ejemplo1: {
        value: {
          package_id: 1,
          branch_id: 3,
          status: 'in transit',
          partial_cost: 5.75,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Registro de historial creado exitosamente',
    schema: {
      example: {
        history_id: 17,
        package: {
          package_id: 1,
          tracking_number: 'TRK1000000000',
          weight: 4.74,
          height: 40.15,
          length: 79.83,
          status: 'in transit',
        },
        branch: {
          branch_id: 3,
          name: 'Sucursal Pacífico Guadalajara',
          address: 'Av. Vallarta 3950, Guadalajara',
          country: 'México',
          open_time: '09:00:00',
          close_time: '18:00:00',
          isActive: true,
        },
        status: 'in transit',
        date: '2025-07-28T02:13:51.394Z',
        partial_cost: 5.75,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Datos de entrada inválidos o faltantes',
  })
  @ApiNotFoundResponse({
    description: 'Paquete o sucursal no encontrada',
  })
  @ApiConflictResponse({
    description: 'El registro de historial ya existe',
  })
  create(@Body() dto: CreatePackageHistoryDto) {
    return this.historyPackageService.createHistory(dto);
  }

  @Get('tracking/:tracking')
  @ApiOperation({
    summary: 'Obtener historial por tracking',
    description:
      'Recupera todo el historial de eventos de un paquete usando su número de tracking',
  })
  @ApiParam({
    name: 'tracking',
    description: 'Número de tracking del paquete',
    type: String,
    example: 'PKG-ABC123XYZ',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Historial completo del paquete',
    schema: {
      example: [
        {
          history_id: 1,
          branch: {
            branch_id: 2,
            name: 'Sucursal Norte Monterrey',
            address: 'Av. Constitución 2500 Pte, Monterrey',
            country: 'México',
            open_time: '07:30:00',
            close_time: '19:30:00',
            isActive: true,
          },
          status: 'in transit',
          date: '2025-07-28T02:01:31.000Z',
          partial_cost: 0,
        },
        {
          history_id: 9,
          branch: {
            branch_id: 4,
            name: 'Sucursal Sur Mérida',
            address: 'Calle 60 299, Mérida',
            country: 'México',
            open_time: '08:30:00',
            close_time: '17:30:00',
            isActive: true,
          },
          status: 'in transit',
          date: '2025-07-28T02:12:00.000Z',
          partial_cost: 1206.08,
        },
        {
          history_id: 17,
          branch: {
            branch_id: 3,
            name: 'Sucursal Pacífico Guadalajara',
            address: 'Av. Vallarta 3950, Guadalajara',
            country: 'México',
            open_time: '09:00:00',
            close_time: '18:00:00',
            isActive: true,
          },
          status: 'in transit',
          date: '2025-07-28T02:13:51.000Z',
          partial_cost: 5.75,
        },
      ],
    },
  })
  @ApiNotFoundResponse({
    description: 'No se encontró historial para el tracking proporcionado',
  })
  async findByTracking(@Param('tracking') tracking: string) {
    return this.historyPackageService.findByTrackingNumber(tracking);
  }

  @Get('tracking/:tracking/:history_id')
  @ApiOperation({
    summary: 'Obtener evento específico del historial',
    description:
      'Recupera un evento específico del historial validando que pertenezca al paquete',
  })
  @ApiParam({
    name: 'tracking',
    description: 'Número de tracking del paquete',
    type: String,
    example: 'PKG-ABC123XYZ',
  })
  @ApiParam({
    name: 'history_id',
    description: 'ID del evento histórico',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Detalle del evento histórico',
    schema: {
      example: {
        history_id: 1,
        package: {
          package_id: 1,
          tracking_number: 'TRK1000000000',
          weight: 4.74,
          height: 40.15,
          length: 79.83,
          status: 'in transit',
        },
        branch: {
          branch_id: 2,
          name: 'Sucursal Norte Monterrey',
          address: 'Av. Constitución 2500 Pte, Monterrey',
          country: 'México',
          open_time: '07:30:00',
          close_time: '19:30:00',
          isActive: true,
        },
        status: 'in transit',
        date: '2025-07-28T02:01:31.000Z',
        partial_cost: 1000,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Evento no encontrado o no coincide con el paquete',
  })
  async findOneByTrackingAndId(
    @Param('tracking') tracking: string,
    @Param('history_id', ParseIntPipe) id: number,
  ) {
    return this.historyPackageService.findOneByTrackingAndId(tracking, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'courier')
  @Patch(':history_id')
  @ApiOperation({
    summary: 'Actualizar evento de historial',
    description: 'Actualiza los datos de un evento existente en el historial',
  })
  @ApiParam({
    name: 'history_id',
    description: 'ID del evento histórico a actualizar',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdatePackageHistoryDto,
    description: 'Campos a actualizar',
    examples: {
      ejemplo1: {
        value: {
          status: 'delivered',
          partial_cost: 8.0,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Evento actualizado exitosamente',
    schema: {
      example: {
        history_id: 1,
        package: {
          package_id: 1,
          tracking_number: 'TRK1000000000',
          weight: 4.74,
          height: 40.15,
          length: 79.83,
          status: 'in transit',
        },
        branch: {
          branch_id: 2,
          name: 'Sucursal Norte Monterrey',
          address: 'Av. Constitución 2500 Pte, Monterrey',
          country: 'México',
          open_time: '07:30:00',
          close_time: '19:30:00',
          isActive: true,
        },
        status: 'in transit',
        date: '2025-07-28T02:01:31.000Z',
        partial_cost: 8,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Evento histórico no encontrado',
  })
  @ApiBadRequestResponse({
    description: 'Datos de actualización inválidos',
  })
  update(
    @Param('history_id', ParseIntPipe) id: number,
    @Body() dto: UpdatePackageHistoryDto,
  ) {
    return this.historyPackageService.updateHistory(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'courier')
  @Delete(':history_id')
  @ApiOperation({
    summary: 'Eliminar evento de historial',
    description: 'Elimina permanentemente un evento del historial de paquetes',
  })
  @ApiParam({
    name: 'history_id',
    description: 'ID del evento histórico a eliminar',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Evento eliminado exitosamente',
    schema: {
      example: {
        message: 'Evento histórico eliminado correctamente',
        history_id: 1,
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Evento histórico no encontrado',
  })
  remove(@Param('history_id', ParseIntPipe) id: number) {
    return this.historyPackageService.removeHistory(id);
  }
}
