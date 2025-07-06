import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { RouteService } from './route.service';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('Routes')
//@ApiBearerAuth()
@Controller('route')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Post()
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @HttpCode(201)
  @ApiOperation({ summary: 'Registrar una nueva ruta entre sucursales' })
  @ApiResponse({
    status: 201,
    description: 'Ruta creada exitosamente',
  })
  @ApiResponse({
    status: 409,
    description:
      'Ya existe una ruta con la misma información (origin_id y destination_id)',
  })
  create(@Body() createRouteDto: CreateRouteDto) {
    return this.routeService.create(createRouteDto);
  }

  @Get()
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @ApiOperation({ summary: 'Mostrar todas las rutas activas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de rutas activas',
  })
  findAll() {
    return this.routeService.findAll();
  }

  @Get(':id')
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @ApiOperation({ summary: 'Visualizar una ruta específica por ID' })
  @ApiResponse({
    status: 200,
    description: 'Información de la ruta obtenida correctamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Ruta no encontrada',
  })
  findOne(@Param('id') id: string) {
    return this.routeService.findOne(+id);
  }

  @Patch(':id')
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @ApiOperation({
    summary: 'Actualizar parcialmente la información de una ruta',
  })
  @ApiResponse({
    status: 200,
    description: 'Ruta actualizada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Ruta no encontrada',
  })
  update(@Param('id') id: string, @Body() updateRouteDto: UpdateRouteDto) {
    return this.routeService.update(+id, updateRouteDto);
  }

  @Delete(':id')
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @ApiOperation({ summary: 'Eliminar (soft delete) una ruta' })
  @ApiResponse({
    status: 200,
    description: 'Ruta eliminada correctamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Ruta no encontrada',
  })
  remove(@Param('id') id: string) {
    return this.routeService.remove(+id);
  }
}
