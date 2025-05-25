import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { PackageListAssignmentService } from './package-assignment.service';
import { CreatePackageListAssignmentDto } from './dto/create-packageassignment.dto';
import { UpdatePackageListAssignmentDto } from './dto/update-packageassignment.dto';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Asignaciones de Listas de Paquetes')
//@ApiBearerAuth()
@Controller('package-assignments')
//@UseGuards(JwtAuthGuard, RolesGuard)
export class PackageListAssignmentController {
  constructor(
    private readonly packageListAssignmentService: PackageListAssignmentService,
  ) {}

  // Solo admin
  @Post()
  //@Roles('admin')
  @ApiOperation({ summary: 'Crear una nueva asignación de paquetes' })
  @ApiResponse({ status: 201, description: 'Asignación creada exitosamente', type: PackageListAssignment })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiBody({ type: CreatePackageListAssignmentDto })
  create(
    @Body() createPackageListAssignmentDto: CreatePackageListAssignmentDto,
  ): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.create(createPackageListAssignmentDto);
  }

  // Solo admin
  @Get()
  //@Roles('admin')
  @ApiOperation({ summary: 'Obtener todas las asignaciones de paquetes' })
  @ApiResponse({ status: 200, description: 'Listado de todas las asignaciones', type: [PackageListAssignment] })
  findAll(): Promise<PackageListAssignment[]> {
    return this.packageListAssignmentService.findAll();
  }

  // admin y courier
  @Get(':id')
  //@Roles('admin', 'courier')
  @ApiOperation({ summary: 'Obtener una asignación por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Asignación encontrada', type: PackageListAssignment })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.findOne(id);
  }

  // admin y courier
  @Patch(':id')
  //@Roles('admin', 'courier')
  @ApiOperation({ summary: 'Actualizar una asignación por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Asignación actualizada', type: PackageListAssignment })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  @ApiBody({ type: UpdatePackageListAssignmentDto })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePackageListAssignmentDto: UpdatePackageListAssignmentDto,
  ): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.update(id, updatePackageListAssignmentDto);
  }

  // Solo admin
  @Delete(':id')
  //@Roles('admin')
  @ApiOperation({ summary: 'Eliminar una asignación por ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: 'Asignación eliminada correctamente' })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    return this.packageListAssignmentService.delete(id);
  }
}
