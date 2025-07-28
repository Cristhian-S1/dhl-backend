import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  HttpCode,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
  ApiBody,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiExtraModels(CreateBranchDto, UpdateBranchDto)
@ApiTags('Branches')
@Controller('branch')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear sucursal',
    description: 'Crea una nueva sucursal de distribución (requiere rol admin)',
  })
  @ApiBody({
    type: CreateBranchDto,
    examples: {
      example1: {
        value: {
          name: 'Sucursal Quito Norte',
          address: 'Av. Amazonas N34-451',
          country: 'Ecuador',
          open_time: '08:30',
          close_time: '18:30',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Sucursal creada exitosamente',
    schema: {
      example: {
        branch_id: 11,
        name: 'Sucursal Quito Norte',
        address: 'Av. Amazonas N34-451',
        country: 'Ecuador',
        open_time: '08:30',
        close_time: '18:30',
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 409, description: 'Conflicto: sucursal ya existe' })
  @ApiUnauthorizedResponse({ description: 'No autorizado' })
  @ApiForbiddenResponse({ description: 'Permisos insuficientes' })
  create(@Body() createBranchDto: CreateBranchDto) {
    return this.branchService.create(createBranchDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar sucursales activas',
    description: 'Obtiene todas las sucursales activas en el sistema',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de sucursales',
    schema: {
      example: [
        {
          branch_id: 2,
          name: 'Sucursal Norte Monterrey',
          address: 'Av. Constitución 2500 Pte, Monterrey',
          country: 'México',
          open_time: '07:30:00',
          close_time: '19:30:00',
          isActive: true,
        },
      ],
    },
  })
  findAll() {
    return this.branchService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener sucursal por ID',
    description: 'Obtiene los detalles de una sucursal específica',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la sucursal',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles de la sucursal',
    schema: {
      example: {
        branch_id: 1,
        name: 'Sucursal Central CDMX',
        address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
        country: 'México',
        open_time: '08:00:00',
        close_time: '20:00:00',
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.branchService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar sucursal',
    description: 'Actualiza los datos de una sucursal existente',
  })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiBody({
    type: UpdateBranchDto,
    examples: {
      example1: {
        value: {
          name: 'Sucursal Quito Centro',
          close_time: '19:00',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Sucursal actualizada',
    schema: {
      example: {
        branch_id: 1,
        name: 'Sucursal Quito Centro',
        close_time: '19:00',
        isActive: true,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBranchDto: UpdateBranchDto,
  ) {
    return this.branchService.update(id, updateBranchDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Eliminar sucursal',
    description: 'Realiza un soft delete de la sucursal (marca como inactiva)',
  })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiResponse({ status: 204, description: 'Sucursal desactivada' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  @ApiResponse({
    status: 400,
    description: 'No se puede desactivar (tiene recursos asociados)',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.branchService.remove(id);
  }
}
