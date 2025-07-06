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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ListAssignmentService } from './list-assignment.service';
import { CreateListAssignmentDto } from './dto/create-list-assignment.dto';
import { UpdateListAssignmentDto } from './dto/update-list-assignment.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('List-Assignment')
//@ApiBearerAuth()
//@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assignments')
export class ListAssignmentController {
  constructor(private readonly service: ListAssignmentService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva asignación de courier y van' })
  @ApiResponse({
    status: 201,
    description: 'Asignación creada correctamente',
    schema: {
      example: {
        assignment_id: 1,
        status: 'pending',
        created_at: '2024-05-27T13:00:00.000Z',
        courier: { user_id: 10, firstName: 'Juan' },
        van: { van_id: 5, license_plate: 'ABCD-123' },
      },
    },
  })
  create(@Body() dto: CreateListAssignmentDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las asignaciones' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener asignación por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findById(id);
  }

  @Get('courier/:courierId/active')
  @ApiOperation({ summary: 'Obtener la asignación activa del courier' })
  findActiveByCourier(@Param('courierId', ParseIntPipe) courierId: number) {
    return this.service.findActiveByCourier(courierId);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar una asignación: status, van, courier o sucursal',
  })
  @ApiResponse({
    status: 200,
    description: 'Asignación actualizada correctamente',
    schema: {
      example: {
        assignment_id: 1,
        status: 'in progress',
        completed_at: null,
        courier: { user_id: 10 },
        van: { van_id: 5 },
        branch: { branch_id: 3 },
      },
    },
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateListAssignmentDto,
  ) {
    return this.service.updateAssignment(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar asignación (si no tiene journey)' })
  @ApiResponse({
    status: 200,
    description: 'Asignación eliminada correctamente',
    schema: { example: { message: 'Asignación eliminada correctamente' } },
  })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteAssignment(id);
  }
}
