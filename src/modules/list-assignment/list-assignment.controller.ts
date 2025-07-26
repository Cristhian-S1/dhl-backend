import {
  Controller,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Get,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { ListAssignmentService } from './list-assignment.service';
import { CreateListAssignmentDto } from './dto/create-list-assignment.dto';
import { UpdateListAssignmentDto } from './dto/update-list-assignment.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('List-Assignment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assignments')
export class ListAssignmentController {
  constructor(private readonly service: ListAssignmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear asignación',
    description: 'Asigna un repartidor y una van para realizar entregas',
  })
  @ApiBody({
    type: CreateListAssignmentDto,
    examples: {
      example1: {
        summary: 'Asignación estándar',
        value: {
          courier_id: 10,
          van_id: 5,
          branch_id: 3,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Asignación creada exitosamente',
    schema: {
      example: {
        assignment_id: 1,
        status: 'pending',
        created_at: '2025-05-20T08:00:00Z',
        courier: { user_id: 10, firstName: 'Carlos' },
        van: { van_id: 5, license_plate: 'ABC-1234' },
        branch: { branch_id: 3, name: 'Sucursal Quito' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Recurso no encontrado' })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: repartidor o van ya asignados',
  })
  create(@Body() dto: CreateListAssignmentDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar asignaciones',
    description: 'Obtiene todas las asignaciones en el sistema',
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de asignaciones',
    schema: {
      example: [
        {
          assignment_id: 1,
          status: 'in_progress',
          created_at: '2025-05-20T08:00:00Z',
          courier: { firstName: 'Carlos' },
          van: { license_plate: 'ABC-1234' },
        },
      ],
    },
  })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener asignación por ID',
    description: 'Obtiene los detalles completos de una asignación',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la asignación',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Detalles de la asignación',
    schema: {
      example: {
        assignment_id: 1,
        status: 'in_progress',
        created_at: '2025-05-20T08:00:00Z',
        courier: {
          user_id: 10,
          firstName: 'Carlos',
          lastName: 'Mendoza',
        },
        van: {
          van_id: 5,
          license_plate: 'ABC-1234',
          model: 'Ford Transit 2025',
        },
        branch: {
          branch_id: 3,
          name: 'Sucursal Quito',
        },
        packages: [
          {
            package_id: 1,
            tracking_number: 'PKG-ABC123',
            status: 'in_transit',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findById(id);
  }

  @Get('courier/:courierId/active')
  @ApiOperation({
    summary: 'Asignación activa del repartidor',
    description: 'Obtiene la asignación actualmente activa de un repartidor',
  })
  @ApiParam({
    name: 'courierId',
    description: 'ID del repartidor',
    type: Number,
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Asignación activa',
    schema: {
      example: {
        assignment_id: 1,
        status: 'in_progress',
        van: { license_plate: 'ABC-1234' },
        packagesCount: 5,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'No hay asignación activa' })
  findActiveByCourier(@Param('courierId', ParseIntPipe) courierId: number) {
    return this.service.findActiveByCourier(courierId);
  }

  @Roles('admin')
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar asignación',
    description: 'Actualiza el estado o recursos de una asignación',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la asignación',
    type: Number,
    example: 1,
  })
  @ApiBody({
    type: UpdateListAssignmentDto,
    examples: {
      example1: {
        summary: 'Cambiar estado',
        value: {
          status: 'completed',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Asignación actualizada',
    schema: {
      example: {
        assignment_id: 1,
        status: 'completed',
        completed_at: '2025-05-20T18:00:00Z',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  @ApiResponse({ status: 400, description: 'Transición de estado inválida' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateListAssignmentDto,
  ) {
    return this.service.updateAssignment(id, dto);
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Eliminar asignación',
    description: 'Elimina una asignación (solo si no tiene journey asociado)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID de la asignación',
    type: Number,
    example: 1,
  })
  @ApiResponse({ status: 204, description: 'Asignación eliminada' })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  @ApiResponse({
    status: 400,
    description: 'No se puede eliminar (tiene journey asociado)',
  })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteAssignment(id);
  }
}
