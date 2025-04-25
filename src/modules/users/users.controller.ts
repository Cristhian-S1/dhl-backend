/* eslint-disable prettier/prettier */

import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateCourierDto } from './dto/create-courier.dto';
import { UpdateCourierDto } from './dto/update-courier.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Users - Couriers')
@UseGuards(JwtAuthGuard)
@Controller('users/couriers')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('admin')
  @ApiOperation({ summary: 'Crear un repartidor' })
  @ApiResponse({ status: 201, description: 'Repartidor creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Error al crear repartidor' })
  create(@Body() dto: CreateCourierDto) {
    return this.usersService.createCourier(dto);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Listar todos los repartidores' })
  @ApiResponse({ status: 200, description: 'Lista de repartidores' })
  @ApiResponse({ status: 404, description: 'No se encontraron repartidores' })
  findAll() {
    return this.usersService.findCouriers();
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar un repartidor por ID' })
  @ApiResponse({ status: 200, description: 'Repartidor actualizado correctamente' })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCourierDto,
  ) {
    return this.usersService.updateCourier(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar un repartidor por ID' })
  @ApiResponse({ status: 200, description: 'Repartidor eliminado correctamente' })
  @ApiResponse({ status: 404, description: 'Repartidor no encontrado' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.deleteCourier(id);
  }
}

