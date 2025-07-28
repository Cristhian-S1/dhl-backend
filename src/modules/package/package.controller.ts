import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Patch,
  Delete,
  ParseIntPipe,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PackageService } from './package.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { PACKAGE_STATUS } from 'src/common/constants/package.constants';
import { Package } from 'src/database/entities/package.entity';

@ApiTags('Packages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('packages')
export class PackageController {
  constructor(private readonly service: PackageService) {}

  @Roles('client')
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear paquete',
    description:
      'Crea un nuevo paquete para envío. Solo disponible para clientes.',
  })
  @ApiBody({
    type: CreatePackageDto,
    examples: {
      example1: {
        summary: 'Envío estándar',
        value: {
          receiver_email: 'destinatario@empresa.com',
          origin_id: 1,
          destination_id: 3,
          weight: 2.5,
          height: 25.0,
          length: 40.0,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Paquete creado exitosamente',
    schema: {
      example: {
        package_id: 51,
        tracking_number: 'PKG-FMBWBWAMSLNDJHB',
        weight: 2.5,
        height: 25,
        length: 40,
        status: 'pending',
        sender: {
          user_id: 12,
          email: 'usuario@ejemplo.com',
          password:
            '$2b$10$DnrWRpQiYHVvMz9seZjcDeoiRnmOayAFCQKXl5ETU4588SpZwCYty',
          firstName: 'Juan',
          lastName: 'Pérez',
          phone: '+593991234567',
          role: 'client',
          isActive: true,
        },
        receiver: {
          user_id: 4,
          email: 'cliente4@correo.com',
          password:
            '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
          firstName: 'María',
          lastName: 'Rojas',
          phone: '+56992682394',
          role: 'client',
          isActive: true,
        },
        origin_branch: {
          branch_id: 1,
          name: 'Sucursal Central CDMX',
          address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
          country: 'México',
          open_time: '08:00:00',
          close_time: '20:00:00',
          isActive: true,
        },
        destination_branch: {
          branch_id: 4,
          name: 'Sucursal Sur Mérida',
          address: 'Calle 60 299, Mérida',
          country: 'México',
          open_time: '08:30:00',
          close_time: '17:30:00',
          isActive: true,
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'Sucursal no encontrada' })
  create(@Req() req, @Body() dto: CreatePackageDto) {
    return this.service.createPackage(req.user.user_id, dto);
  }

  @Get('sent/:user_id')
  @ApiOperation({
    summary: 'Paquetes enviados',
    description:
      'Obtiene todos los paquetes enviados por un usuario específico',
  })
  @ApiParam({
    name: 'user_id',
    description: 'ID del usuario remitente',
    type: Number,
    example: 5,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de paquetes enviados',
    schema: {
      example: [
        {
          package_id: 47,
          tracking_number: 'TRK1000000046',
          weight: 4.42,
          height: 85.28,
          length: 37.82,
          status: 'in transit',
          receiver: {
            user_id: 4,
            email: 'cliente4@correo.com',
            password:
              '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
            firstName: 'María',
            lastName: 'Rojas',
            phone: '+56992682394',
            role: 'client',
            isActive: true,
          },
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
            branch_id: 6,
            name: 'Sucursal Frontera Tijuana',
            address: 'Blvd. Agua Caliente 4558, Tijuana',
            country: 'México',
            open_time: '07:00:00',
            close_time: '21:00:00',
            isActive: true,
          },
          assignment: {
            assignment_id: 2,
            status: 'in progress',
            created_at: '2025-07-28T02:01:31.000Z',
            completed_at: null,
          },
        },
      ],
    },
  })
  findSent(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.service.findSentByUser(user_id);
  }

  @Get('received/:user_id')
  @ApiOperation({
    summary: 'Paquetes recibidos',
    description:
      'Obtiene todos los paquetes recibidos por un usuario específico',
  })
  @ApiParam({
    name: 'user_id',
    description: 'ID del usuario destinatario',
    type: Number,
    example: 8,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de paquetes recibidos',
    schema: {
      example: [
        {
          package_id: 47,
          tracking_number: 'TRK1000000046',
          weight: 4.42,
          height: 85.28,
          length: 37.82,
          status: 'in transit',
          receiver: {
            user_id: 4,
            email: 'cliente4@correo.com',
            password:
              '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
            firstName: 'María',
            lastName: 'Rojas',
            phone: '+56992682394',
            role: 'client',
            isActive: true,
          },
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
            branch_id: 6,
            name: 'Sucursal Frontera Tijuana',
            address: 'Blvd. Agua Caliente 4558, Tijuana',
            country: 'México',
            open_time: '07:00:00',
            close_time: '21:00:00',
            isActive: true,
          },
          assignment: {
            assignment_id: 2,
            status: 'in progress',
            created_at: '2025-07-28T02:01:31.000Z',
            completed_at: null,
          },
        },
      ],
    },
  })
  findReceived(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.service.findReceivedByUser(user_id);
  }

  @Get('by-assignment/:assignment_id')
  @ApiOperation({
    summary: 'Paquetes por asignación',
    description:
      'Obtiene todos los paquetes asociados a una asignación específica',
  })
  @ApiParam({
    name: 'assignment_id',
    description: 'ID de la asignación',
    type: Number,
    example: 12,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de paquetes de la asignación',
    schema: {
      example: [
        {
          package_id: 47,
          tracking_number: 'TRK1000000046',
          weight: 4.42,
          height: 85.28,
          length: 37.82,
          status: 'in transit',
          sender: {
            user_id: 5,
            email: 'cliente5@correo.com',
            password:
              '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
            firstName: 'Pedro',
            lastName: 'Soto',
            phone: '+56992682394',
            role: 'client',
            isActive: true,
          },
          receiver: {
            user_id: 4,
            email: 'cliente4@correo.com',
            password:
              '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
            firstName: 'María',
            lastName: 'Rojas',
            phone: '+56992682394',
            role: 'client',
            isActive: true,
          },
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
            branch_id: 6,
            name: 'Sucursal Frontera Tijuana',
            address: 'Blvd. Agua Caliente 4558, Tijuana',
            country: 'México',
            open_time: '07:00:00',
            close_time: '21:00:00',
            isActive: true,
          },
        },
      ],
    },
  })
  @ApiResponse({ status: 404, description: 'Asignación no encontrada' })
  findByAssignment(
    @Param('assignment_id', ParseIntPipe) assignment_id: number,
  ) {
    return this.service.findByAssignment(assignment_id);
  }

  @Get('unassigned')
  @ApiOperation({
    summary: 'Paquetes sin asignar',
    description:
      'Obtiene todos los paquetes que no tienen asignación a un repartidor',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de paquetes no asignados',
    schema: {
      example: [
        {
          package_id: 51,
          tracking_number: 'PKG-FMBWBWAMSLNDJHB',
          weight: 2.5,
          height: 25,
          length: 40,
          status: 'pending',
          sender: {
            user_id: 12,
            email: 'usuario@ejemplo.com',
            password:
              '$2b$10$DnrWRpQiYHVvMz9seZjcDeoiRnmOayAFCQKXl5ETU4588SpZwCYty',
            firstName: 'Juan',
            lastName: 'Pérez',
            phone: '+593991234567',
            role: 'client',
            isActive: true,
          },
          receiver: {
            user_id: 4,
            email: 'cliente4@correo.com',
            password:
              '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
            firstName: 'María',
            lastName: 'Rojas',
            phone: '+56992682394',
            role: 'client',
            isActive: true,
          },
          origin_branch: {
            branch_id: 1,
            name: 'Sucursal Central CDMX',
            address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
            country: 'México',
            open_time: '08:00:00',
            close_time: '20:00:00',
            isActive: true,
          },
          destination_branch: {
            branch_id: 4,
            name: 'Sucursal Sur Mérida',
            address: 'Calle 60 299, Mérida',
            country: 'México',
            open_time: '08:30:00',
            close_time: '17:30:00',
            isActive: true,
          },
        },
      ],
    },
  })
  findUnassigned() {
    return this.service.findUnassigned();
  }

  @Get()
  @ApiOperation({
    summary: 'Obtener todos los paquetes',
    description: 'Retorna una lista con todos los paquetes registrados.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista completa de paquetes',
    schema: {
      example: [
        {
          package_id: 51,
          tracking_number: 'PKG-FMBWBWAMSLNDJHB',
          weight: 2.5,
          height: 25,
          length: 40,
          status: 'pending',
          sender: {
            user_id: 12,
            email: 'usuario@ejemplo.com',
            password:
              '$2b$10$DnrWRpQiYHVvMz9seZjcDeoiRnmOayAFCQKXl5ETU4588SpZwCYty',
            firstName: 'Juan',
            lastName: 'Pérez',
            phone: '+593991234567',
            role: 'client',
            isActive: true,
          },
          receiver: {
            user_id: 4,
            email: 'cliente4@correo.com',
            password:
              '$2b$10$HfXY4e39CjSyMRfKpeFep.w53IlHtzpQzrcZG3OMmDRyXyEwEGnqC',
            firstName: 'María',
            lastName: 'Rojas',
            phone: '+56992682394',
            role: 'client',
            isActive: true,
          },
          origin_branch: {
            branch_id: 1,
            name: 'Sucursal Central CDMX',
            address: 'Av. Paseo de la Reforma 505, Cuauhtémoc',
            country: 'México',
            open_time: '08:00:00',
            close_time: '20:00:00',
            isActive: true,
          },
          destination_branch: {
            branch_id: 4,
            name: 'Sucursal Sur Mérida',
            address: 'Calle 60 299, Mérida',
            country: 'México',
            open_time: '08:30:00',
            close_time: '17:30:00',
            isActive: true,
          },
          assignment: null,
        },
      ],
    },
  })
  findAllPackages(): Promise<Package[]> {
    return this.service.findAll();
  }

  @Roles('admin','client')
  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar paquete',
    description: 'Actualiza los datos de un paquete existente',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del paquete',
    type: String,
    example: 'PKG-ABC123XYZ456',
  })
  @ApiBody({
    type: UpdatePackageDto,
    examples: {
      example1: {
        summary: 'Actualizar destino',
        value: {
          destination_id: 4,
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Paquete actualizado',
    schema: {
      example: {
        package_id: 51,
        tracking_number: 'PKG-FMBWBWAMSLNDJHB',
        weight: 2.5,
        height: 25,
        length: 40,
        status: 'pending',
        destination_branch: {
          branch_id: 7,
          name: 'Sucursal Golfo Veracruz',
          address: 'Av. Rafael Murillo Vidal 1735, Veracruz',
          country: 'México',
          open_time: '08:00:00',
          close_time: '18:30:00',
          isActive: true,
        },
        assignment: {
          assignment_id: 1,
          status: 'pending',
          created_at: '2025-07-28T01:56:21.000Z',
          completed_at: null,
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Paquete no encontrado' })
  @ApiResponse({
    status: 400,
    description: 'No se puede modificar en estado actual',
  })
  update(@Param('id') id: string, @Body() dto: UpdatePackageDto) {
    return this.service.updatePackage(id, dto);
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Eliminar paquete',
    description: 'Elimina un paquete (solo si está en estado PENDING)',
  })
  @ApiParam({
    name: 'id',
    description: 'ID del paquete',
    type: Number,
    example: 1,
  })
  @ApiResponse({ status: 204, description: 'Paquete eliminado' })
  @ApiResponse({
    status: 400,
    description: 'No se puede eliminar en estado actual',
  })
  @ApiResponse({ status: 404, description: 'Paquete no encontrado' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.deletePackage(id);
  }
}
