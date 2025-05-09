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
  HttpStatus,
} from '@nestjs/common';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Branch } from 'src/database/entities/branch.entity';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiExtraModels(CreateBranchDto, UpdateBranchDto)
@ApiTags('Branches')
//@ApiBearerAuth() // Para indicar que se necesita token JWT en Swagger UI
@Controller('branch')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Post()
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @HttpCode(HttpStatus.CREATED)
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Obtener una sucursal por ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Identificador de la sucursal',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Sucursal encontrada',
    type: Branch,
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  findOne(@Param('id') branch_id: number) {
    return this.branchService.findOne(branch_id);
  }

  @Patch(':id') // Actualización parcial
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Actualizar sucursal' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Identificador de la sucursal a actualizar',
    example: 1,
  })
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
  update(
    @Param('id') branch_id: number,
    @Body() updateBranchDto: UpdateBranchDto,
  ) {
    return this.branchService.update(branch_id, updateBranchDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar sucursal' })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Identificador de la sucursal a eliminar',
    example: 1,
  })
  @ApiResponse({
    status: 204,
    description: 'Sucursal eliminada',
    schema: {
      example: { message: 'Branch with ID 1 has been successfully deleted' },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada',
  })
  remove(@Param('id') branch_id: number) {
    return this.branchService.remove(branch_id);
  }
}
