import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JourneyService } from './journey.service';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';
import { UpdateVisitedDto } from './dto/update-journey-route.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';

@ApiTags('Journey-Routes')
//@ApiBearerAuth()
//@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('journeys/routes')
export class JourneyRouteController {
  constructor(private readonly service: JourneyService) {}

  @Post()
  @ApiOperation({ summary: 'Crear relación entre Journey y Route' })
  @ApiResponse({
    status: 201,
    description: 'Relación creada exitosamente',
    schema: {
      example: {
        id: 1,
        journey_id: 2,
        route_id: 5,
        sequence: 1,
        visited: false,
        visited_at: null,
      },
    },
  })
  create(@Body() dto: CreateJourneyRouteDto) {
    return this.service.createJourneyRoute(dto);
  }

  @Get(':journey_id')
  @ApiOperation({ summary: 'Obtener todas las rutas asociadas a un Journey' })
  @ApiResponse({
    status: 200,
    description: 'Listado de rutas',
    schema: {
      example: [
        { id: 1, sequence: 1, visited: false, route: { route_id: 5 } },
        { id: 2, sequence: 2, visited: false, route: { route_id: 3 } },
      ],
    },
  })
  findByJourney(@Param('journey_id', ParseIntPipe) id: number) {
    return this.service.findJourneyRoutesByJourney(id);
  }

  @Patch(':id/visited')
  @ApiOperation({
    summary: 'Actualizar estado visited de una ruta del journey',
  })
  @ApiResponse({
    status: 200,
    description: 'Estado actualizado correctamente',
    schema: {
      example: {
        id: 1,
        visited: true,
        visited_at: '2024-05-26T14:00:00Z',
      },
    },
  })
  updateVisited(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVisitedDto,
  ) {
    return this.service.updateJourneyRouteVisited(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar relación Journey-Route' })
  @ApiResponse({ status: 200, description: 'Relación eliminada correctamente' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.removeJourneyRoute(id);
  }
}
