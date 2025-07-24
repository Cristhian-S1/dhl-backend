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
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';

import { CouriersService } from './couriers.service';
import { CreateCourierDto } from './dto/create-courier.dto';
import { UpdateCourierDto } from './dto/update-courier.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Users - Couriers')
@ApiBearerAuth()
@Controller('users/couriers')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class CouriersController {
  constructor(private readonly couriersService: CouriersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear repartidor',
    description: 'Registra un nuevo repartidor en el sistema',
  })
  @ApiBody({
    type: CreateCourierDto,
    examples: {
      example1: {
        summary: 'Repartidor estándar',
        value: {
          email: 'repartidor@empresa.com',
          password: 'SecurePass123',
          firstName: 'Carlos',
          lastName: 'Mendoza',
          phone: '+593991234567',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Repartidor creado exitosamente',
    schema: {
      example: {
        user_id: 10,
        email: 'repartidor@empresa.com',
        firstName: 'Carlos',
        role: 'courier',
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 409, description: 'El email ya está registrado' })
  create(@Body() dto: CreateCourierDto) {
    return this.couriersService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar repartidores activos',
    description: 'Obtiene todos los repartidores activos en el sistema',
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de repartidores',
    schema: {
      example: [
        {
          user_id: 10,
          email: 'repartidor@empresa.com',
          firstName: 'Carlos',
          lastName: 'Mendoza',
          isActive: true,
          assignmentsCount: 3,
        },
      ],
    },
  })
  findAll() {
    return this.couriersService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener repartidor por ID',
    description: 'Obtiene los detalles completos de un repartidor',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del repartidor',
    type: Number,
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles del repartidor',
    schema: {
      example: {
        user_id: 10,
        email: 'repartidor@empresa.com',
        firstName: 'Carlos',
        lastName: 'Mendoza',
        phone: '+593991234567',
        role: 'courier',
        isActive: true,
        currentAssignment: {
          assignment_id: 5,
          status: 'in_progress',
          van: { license_plate: 'ABC-1234' },
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.couriersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar repartidor',
    description: 'Actualiza los datos de un repartidor existente',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del repartidor',
    type: Number,
    example: 10,
  })
  @ApiBody({
    type: UpdateCourierDto,
    examples: {
      example1: {
        summary: 'Actualizar datos básicos',
        value: {
          firstName: 'Carlos Andrés',
          phone: '+593992233445',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Repartidor actualizado',
    schema: {
      example: {
        user_id: 10,
        firstName: 'Carlos Andrés',
        phone: '+593992233445',
        updatedAt: '2023-05-20T14:30:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCourierDto) {
    return this.couriersService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Desactivar repartidor',
    description: 'Realiza un soft delete del repartidor (marca como inactivo)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del repartidor',
    type: Number,
    example: 10,
  })
  @ApiResponse({ status: 204, description: 'Repartidor desactivado' })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  @ApiResponse({
    status: 400,
    description: 'No se puede desactivar (tiene asignaciones activas)',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.couriersService.remove(id);
  }
}
