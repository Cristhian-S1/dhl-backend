/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  HttpCode,
} from '@nestjs/common';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import {
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Branch } from 'src/database/entities/branch.entity';

@ApiExtraModels(CreateBranchDto, UpdateBranchDto)
@ApiTags('Branches')
@Controller('branch')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Crear nueva sucursal' })
  @ApiResponse({
    status: 201,
    description: 'Sucursal creada exitosamente',
    type: Branch,
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: ya existe una sucursal con estos datos',
  })
  create(@Body() createBranchDto: CreateBranchDto) {
    return this.branchService.create(createBranchDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las sucursales' })
  @ApiResponse({
    status: 200,
    description: 'Listado de sucursales obtenido',
    type: [Branch],
  })
  findAll() {
    return this.branchService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una sucursal por ID' })
  @ApiResponse({
    status: 200,
    description: 'Sucursal encontrada',
    type: Branch,
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  findOne(@Param('id') id: string) {
    return this.branchService.findOne(+id);
  }

  @Patch(':id') // Actualización parcial
  @HttpCode(200)
  @ApiOperation({ summary: 'Actualizar sucursal' })
  @ApiResponse({
    status: 200,
    description: 'Sucursal actualizada',
    type: Branch,
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: datos duplicados',
  })
  update(@Param('id') id: number, @Body() updateBranchDto: UpdateBranchDto) {
    return this.branchService.update(id, updateBranchDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar sucursal' })
  @ApiResponse({
    status: 200,
    description: 'Sucursal eliminada',
    schema: {
      example: { message: 'Branch with ID 1 has been successfully deleted' },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  remove(@Param('id') id: number) {
    return this.branchService.remove(id);
  }
}
