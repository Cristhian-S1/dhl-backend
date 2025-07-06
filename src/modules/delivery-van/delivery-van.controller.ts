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
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Delivery Vans')
//@ApiBearerAuth()
//@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('delivery-van')
export class DeliveryVanController {
  constructor(private readonly deliveryVanService: DeliveryVanService) {}

  @Post()
  //@Roles('admin')
  @ApiOperation({ summary: 'Crear una nueva van de reparto' })
  @ApiResponse({ status: 201, description: 'Van creada exitosamente' })
  @ApiConflictResponse({ description: 'Ya existe una van con esa placa' })
  @ApiNotFoundResponse({ description: 'La sucursal no existe o está inactiva' })
  @ApiBadRequestResponse({ description: 'Datos inválidos en la solicitud' })
  @ApiUnauthorizedResponse({ description: 'Token no proporcionado o inválido' })
  @ApiForbiddenResponse({ description: 'Acceso denegado por rol' })
  async create(@Body() dto: CreateDeliveryVanDto) {
    return this.deliveryVanService.create(dto);
  }

  @Get()
  //@Roles('admin')
  @ApiOperation({ summary: 'Listar todas las vans activas' })
  @ApiResponse({ status: 200, description: 'Listado de vans activas' })
  async findAll() {
    return this.deliveryVanService.findAll();
  }

  @Get('branch/:branch_id')
  //@Roles('admin')
  @ApiOperation({ summary: 'Obtener vans activas por sucursal' })
  @ApiParam({
    name: 'branch_id',
    type: Number,
    description: 'ID de la sucursal',
  })
  @ApiResponse({ status: 200, description: 'Listado de vans de la sucursal' })
  @ApiNotFoundResponse({ description: 'Sucursal no encontrada o inactiva' })
  async findByBranch(@Param('branch_id', ParseIntPipe) branch_id: number) {
    return this.deliveryVanService.findByBranch(branch_id);
  }

  @Get(':id')
  //@Roles('admin')
  @ApiOperation({ summary: 'Obtener una van por ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la van' })
  @ApiResponse({ status: 200, description: 'Van encontrada' })
  @ApiNotFoundResponse({ description: 'Van no encontrada' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryVanService.findOne(id);
  }

  @Patch(':id')
  //@Roles('admin')
  @ApiOperation({ summary: 'Actualizar una van' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la van' })
  @ApiResponse({ status: 200, description: 'Van actualizada correctamente' })
  @ApiNotFoundResponse({ description: 'Van o sucursal no encontrada' })
  @ApiBadRequestResponse({ description: 'Datos inválidos en la solicitud' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDeliveryVanDto,
  ) {
    return this.deliveryVanService.update(id, dto);
  }

  @Delete(':id')
  //@Roles('admin')
  @ApiOperation({ summary: 'Eliminar (desactivar) una van' })
  @ApiParam({ name: 'id', type: Number, description: 'ID de la van' })
  @ApiResponse({
    status: 200,
    description: 'Van eliminada correctamente (soft delete)',
  })
  @ApiNotFoundResponse({ description: 'Van no encontrada o ya inactiva' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.deliveryVanService.remove(id);
  }
}
