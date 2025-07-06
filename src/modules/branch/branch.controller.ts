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
  Req,
  ParseIntPipe,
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
} from '@nestjs/swagger';
import { Branch } from 'src/database/entities/branch.entity';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiExtraModels(CreateBranchDto, UpdateBranchDto)
@ApiTags('Branches')
//@UseGuards(JwtAuthGuard, RolesGuard)
//@ApiBearerAuth()
@Controller('branch')
export class BranchController {
  constructor(private readonly branchService: BranchService) {}

  @Post()
  @Roles('admin')
  @HttpCode(201)
  @ApiOperation({ summary: 'Crear nueva sucursal' })
  @ApiResponse({
    status: 201,
    description: 'Sucursal creada exitosamente',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: ya existe una sucursal con estos datos',
  })
  create(@Body() createBranchDto: CreateBranchDto) {
    return this.branchService.create(createBranchDto);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener todas las sucursales activas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de sucursales activas',
  })
  findAll() {
    return this.branchService.findAll();
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Obtener sucursal por ID' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Sucursal encontrada',
  })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.branchService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Actualizar una sucursal' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiBody({ type: UpdateBranchDto })
  @ApiResponse({
    status: 200,
    description: 'Sucursal actualizada exitosamente',
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 403, description: 'Sucursal inactiva' })
  @ApiResponse({ status: 409, description: 'Conflicto con otra sucursal' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateBranchDto: UpdateBranchDto,
  ) {
    return this.branchService.update(id, updateBranchDto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(200)
  @ApiOperation({ summary: 'Eliminar (soft delete) una sucursal' })
  @ApiParam({ name: 'id', description: 'ID de la sucursal', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Sucursal y rutas relacionadas desactivadas',
  })
  @ApiResponse({
    status: 404,
    description: 'Sucursal no encontrada o ya inactiva',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.branchService.remove(id);
  }
}
