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
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PackageService } from './package.service';
import { CreatePackageDto } from './dto/create-package.dto';
import { UpdatePackageDto } from './dto/update-package.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('Packages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('packages')
export class PackageController {
  constructor(private readonly service: PackageService) {}

  @Post()
  @Roles('client')
  @ApiOperation({ summary: 'Crear un nuevo paquete' })
  @ApiResponse({ status: 201, description: 'Paquete creado exitosamente' })
  create(@Req() req, @Body() dto: CreatePackageDto) {
    return this.service.createPackage(req.user.user_id, dto);
  }

  @Get('sent/:user_id')
  @ApiOperation({ summary: 'Obtener paquetes enviados por un usuario' })
  @ApiResponse({ status: 200, description: 'Lista de paquetes enviados' })
  findSent(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.service.findSentByUser(user_id);
  }

  @Get('received/:user_id')
  @ApiOperation({ summary: 'Obtener paquetes recibidos por un usuario' })
  @ApiResponse({ status: 200, description: 'Lista de paquetes recibidos' })
  findReceived(@Param('user_id', ParseIntPipe) user_id: number) {
    return this.service.findReceivedByUser(user_id);
  }

  @Get('by-assignment/:assignment_id')
  @ApiOperation({ summary: 'Obtener paquetes por ID de asignación' })
  @ApiResponse({
    status: 200,
    description: 'Lista de paquetes de una asignación',
  })
  findByAssignment(
    @Param('assignment_id', ParseIntPipe) assignment_id: number,
  ) {
    return this.service.findByAssignment(assignment_id);
  }

  @Get('unassigned')
  @ApiOperation({ summary: 'Obtener paquetes sin asignación' })
  @ApiResponse({ status: 200, description: 'Lista de paquetes no asignados' })
  findUnassigned() {
    return this.service.findUnassigned();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un paquete' })
  @ApiResponse({
    status: 200,
    description: 'Paquete actualizado correctamente',
  })
  update(@Param('id') id: string, @Body() dto: UpdatePackageDto) {
    return this.service.updatePackage(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un paquete (solo si está en pendiente)' })
  @ApiResponse({ status: 200, description: 'Paquete eliminado correctamente' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.deletePackage(id);
  }
}
