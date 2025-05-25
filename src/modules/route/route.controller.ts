/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Patch,
  Delete,
  HttpCode,
  ValidationPipe,
  UsePipes,
  UseGuards,
  HttpStatus,
} from '@nestjs/common';
import { RouteService } from './route.service';
import { newRouteRequest } from './dto/create-route.dto';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateRoute } from './dto/updateRoute.dto';
import { Route } from 'src/database/entities/route.entity';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiExtraModels(newRouteRequest, UpdateRoute)
@ApiTags('Routes')
@ApiBearerAuth()
@Controller('route')
export class RouteController {
  constructor(private readonly routeService: RouteService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UsePipes(new ValidationPipe())
  @HttpCode(201)
  @ApiOperation({ summary: 'Registrar una nueva ruta entre sucursales' })
  @ApiResponse({
    status: 201,
    description: 'Ruta creada exitosamente',
    type: Route,
  })
  @ApiResponse({
    status: 409,
    description: 'Ya existe una ruta con la misma informacion',
  })
  async createRoute(@Body() newRouteDto: newRouteRequest) {
    return this.routeService.createRoute(newRouteDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Visualizar una ruta en especifico' })
  @ApiResponse({ status: 201, description: 'route information listed' })
  async findOne(@Param('id') id: number) {
    return this.routeService.findOne(id);
  }
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Mostrar todas las Rutas' })
  @ApiResponse({ status: 200, description: 'Lista de Rutas', type: Route })
  findAll() {
    return this.routeService.findAll();
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UsePipes(new ValidationPipe())
  @ApiOperation({
    summary: 'actualizar informacion  de forma parcial de una ruta',
  })
  @ApiResponse({
    status: 201,
    description: 'Se actualizo la informacion de la ruta',
    type: Route,
  })
  async updateRoute(@Param('id') id: number, @Body() updateRoute: UpdateRoute) {
    return this.routeService.updatePartialRoute(id, updateRoute);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiOperation({ summary: 'Eliminar una ruta especificada' })
  @ApiResponse({
    status: 200,
    description: ' route selecte deleted',
    type: Route,
  })
  async deleteRoute(@Param('id') id: number) {
    await this.routeService.deleteRoute(id);
    return {
      message: 'Route deleted successfully',
      status: HttpStatus.ACCEPTED,
    };
  }
}
