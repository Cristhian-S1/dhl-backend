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
        assignment_id: 6,
        courier: {
          user_id: 13,
          email: 'repartidor@empresa.com',
          password:
            '$2b$10$01sMdiKUekmxrhg9sorNf.f1Bv9ETgZmPq6vUYAR/wqy6bgo0UYlS',
          firstName: 'Carlos',
          lastName: 'Mendoza',
          phone: '+593991234567',
          role: 'courier',
          isActive: true,
        },
        van: {
          van_id: 1,
          license_plate: 'ABC-1234',
          model: 'Ford Transit 2023',
          capacity: 1500,
          volumen_capacity: 12.5,
          branch: {
            branch_id: 1,
            name: 'Sucursal Quito Centro',
            address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
            country: 'México',
            open_time: '08:00:00',
            close_time: '19:00:00',
            isActive: true,
          },
          isInUse: false,
          isActive: true,
        },
        branch: {
          branch_id: 1,
          name: 'Sucursal Quito Centro',
          address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
          country: 'México',
          open_time: '08:00:00',
          close_time: '19:00:00',
          isActive: true,
        },
        status: 'pending',
        created_at: '2025-07-28T00:26:24.380Z',
        completed_at: null,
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
          assignment_id: 6,
          courier: {
            user_id: 13,
            email: 'repartidor@empresa.com',
            password:
              '$2b$10$01sMdiKUekmxrhg9sorNf.f1Bv9ETgZmPq6vUYAR/wqy6bgo0UYlS',
            firstName: 'Carlos',
            lastName: 'Mendoza',
            phone: '+593991234567',
            role: 'courier',
            isActive: true,
          },
          van: {
            van_id: 1,
            license_plate: 'ABC-1234',
            model: 'Ford Transit 2023',
            capacity: 1500,
            volumen_capacity: 12.5,
            isInUse: true,
            isActive: true,
          },
          branch: {
            branch_id: 1,
            name: 'Sucursal Quito Centro',
            address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
            country: 'México',
            open_time: '08:00:00',
            close_time: '19:00:00',
            isActive: true,
          },
          status: 'pending',
          created_at: '2025-07-28T00:26:24.000Z',
          completed_at: null,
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
        courier: {
          user_id: 6,
          email: 'cliente5@correo.com',
          password:
            '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
          firstName: 'Pedro',
          lastName: 'Soto',
          phone: '+56992682394',
          role: 'client',
          isActive: true,
        },
        van: {
          van_id: 1,
          license_plate: 'ABC-1234',
          model: 'Ford Transit 2023',
          capacity: 1500,
          volumen_capacity: 12.5,
          isInUse: true,
          isActive: true,
        },
        branch: {
          branch_id: 1,
          name: 'Sucursal Quito Centro',
          address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
          country: 'México',
          open_time: '08:00:00',
          close_time: '19:00:00',
          isActive: true,
        },
        status: 'pending',
        created_at: '2025-07-27T23:51:24.000Z',
        completed_at: null,
        packages: [
          {
            package_id: 5,
            tracking_number: 'TRK1000000004',
            weight: 4.55,
            height: 53.33,
            length: 91.53,
            status: 'pending',
          },
          {
            package_id: 50,
            tracking_number: 'TRK1000000049',
            weight: 0.75,
            height: 83.95,
            length: 83.24,
            status: 'pending',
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
        assignment_id: 5,
        van: {
          van_id: 5,
          license_plate: 'GHI-7890',
          model: 'Fiat Ducato 2022',
          capacity: 1550,
          volumen_capacity: 12,
          isInUse: false,
          isActive: true,
        },
        branch: {
          branch_id: 5,
          name: 'Sucursal Bajío León',
          address: 'Blvd. Adolfo López Mateos 1817, León',
          country: 'México',
          open_time: '08:00:00',
          close_time: '19:00:00',
          isActive: true,
        },
        status: 'pending',
        created_at: '2025-07-27T23:51:24.000Z',
        completed_at: null,
        packages: [
          {
            package_id: 13,
            tracking_number: 'TRK1000000012',
            weight: 0.92,
            height: 28.38,
            length: 55.47,
            status: 'pending',
          },
          {
            package_id: 48,
            tracking_number: 'TRK1000000047',
            weight: 0.76,
            height: 32.65,
            length: 47.45,
            status: 'pending',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 404, description: 'No hay asignación activa' })
  findActiveByCourier(@Param('courierId', ParseIntPipe) courierId: number) {
    return this.service.findActiveByCourier(courierId);
  }

  @Roles('courier')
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
        assignment_id: 2,
        courier: {
          user_id: 7,
          email: 'courier1@ejemplo.com',
          password:
            '$2b$10$ikZaGuRWVSn5HXsYoAzGeuEvBxQ0AUe7p1YZKZ6HyyNqvh/4FtV1q',
          firstName: 'Juan',
          lastName: 'Pérez',
          phone: '+56992682394',
          role: 'courier',
          isActive: true,
        },
        van: {
          van_id: 2,
          license_plate: 'XYZ-5678',
          model: 'Mercedes Sprinter 2022',
          capacity: 1600,
          volumen_capacity: 13.2,
          branch: {
            branch_id: 2,
            name: 'Sucursal Norte Monterrey',
            address: 'Av. Constitución 2500 Pte, Monterrey',
            country: 'México',
            open_time: '07:30:00',
            close_time: '19:30:00',
            isActive: true,
          },
          isInUse: false,
          isActive: true,
        },
        branch: {
          branch_id: 2,
          name: 'Sucursal Norte Monterrey',
          address: 'Av. Constitución 2500 Pte, Monterrey',
          country: 'México',
          open_time: '07:30:00',
          close_time: '19:30:00',
          isActive: true,
        },
        status: 'in progress',
        created_at: '2025-07-27T23:51:24.000Z',
        completed_at: null,
        journey: {
          journey_id: 1,
          assignment: {
            assignment_id: 2,
            van: {
              van_id: 2,
              license_plate: 'XYZ-5678',
              model: 'Mercedes Sprinter 2022',
              capacity: 1600,
              volumen_capacity: 13.2,
              isInUse: false,
              isActive: true,
            },
            branch: {
              branch_id: 2,
              name: 'Sucursal Norte Monterrey',
              address: 'Av. Constitución 2500 Pte, Monterrey',
              country: 'México',
              open_time: '07:30:00',
              close_time: '19:30:00',
              isActive: true,
            },
            status: 'pending',
            created_at: '2025-07-27T23:51:24.000Z',
            completed_at: null,
            packages: [
              {
                package_id: 1,
                tracking_number: 'TRK1000000000',
                weight: 4.74,
                height: 40.15,
                length: 79.83,
                status: 'pending',
                origin_branch: {
                  branch_id: 2,
                  name: 'Sucursal Norte Monterrey',
                  address: 'Av. Constitución 2500 Pte, Monterrey',
                  country: 'México',
                  open_time: '07:30:00',
                  close_time: '19:30:00',
                  isActive: true,
                },
                destination_branch: {
                  branch_id: 7,
                  name: 'Sucursal Golfo Veracruz',
                  address: 'Av. Rafael Murillo Vidal 1735, Veracruz',
                  country: 'México',
                  open_time: '08:00:00',
                  close_time: '18:30:00',
                  isActive: true,
                },
              },
            ],
            journey: null,
          },
          start_time: '2025-07-28T00:34:21.521Z',
          end_time: null,
          status: 'in progress',
        },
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
