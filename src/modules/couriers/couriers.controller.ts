import {
  Body,
  Controller,
  Delete,
  Get,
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
  @ApiOperation({ summary: 'Crear un repartidor' })
  @ApiResponse({ status: 201, description: 'Repartidor creado exitosamente' })
  @ApiResponse({ status: 409, description: 'Correo ya en uso' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiBody({ type: CreateCourierDto })
  create(@Body() dto: CreateCourierDto) {
    return this.couriersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los repartidores activos' })
  @ApiResponse({ status: 200, description: 'Listado de repartidores activos' })
  findAll() {
    return this.couriersService.findAll();
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener un repartidor por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID del repartidor' })
  @ApiResponse({ status: 200, description: 'Repartidor encontrado' })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.couriersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un repartidor' })
  @ApiResponse({
    status: 200,
    description: 'Repartidor actualizado correctamente',
  })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  @ApiBody({ type: UpdateCourierDto })
  @ApiParam({ name: 'id', type: Number, description: 'ID del repartidor' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCourierDto) {
    return this.couriersService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar (soft delete) un repartidor' })
  @ApiParam({ name: 'id', type: Number, description: 'ID del repartidor' })
  @ApiResponse({
    status: 200,
    description: 'Repartidor desactivado correctamente',
  })
  @ApiResponse({
    status: 400,
    description: 'El repartidor tiene listas activas (pending o in_progress)',
  })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.couriersService.remove(id);
  }
}
