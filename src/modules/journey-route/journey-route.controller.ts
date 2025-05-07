import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JourneyRouteService } from './journey-route.service';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';
import { UpdateJourneyRouteDto } from './dto/update-journey-route.dto';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiExtraModels(CreateJourneyRouteDto, UpdateJourneyRouteDto)
@ApiTags('Branches')
@ApiBearerAuth() // Para indicar que se necesita token JWT en Swagger UI
@Controller('journey-route')
export class JourneyRouteController {
  constructor(private readonly journeyRouteService: JourneyRouteService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear un JourneyRoute' })
  @ApiResponse({
    status: 201,
    description: 'JourneyRoute creado exitosamente',
    type: JourneyRoute,
  })
  create(@Body() createJourneyRouteDto: CreateJourneyRouteDto) {
    return this.journeyRouteService.postTmp(createJourneyRouteDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Listar todos los JourneyRoutes' })
  @ApiResponse({
    status: 200,
    description: 'Lista de JourneyRoutes',
    type: [JourneyRoute],
  })
  findAll() {
    return this.journeyRouteService.findAll();
  }

  @Get(':journey_route_id/:journeys_id/:assignment_id/:couriers_id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Obtener un JourneyRoute por clave compuesta' })
  @ApiParam({ name: 'journey_route_id', type: Number })
  @ApiParam({ name: 'journeys_id', type: Number })
  @ApiParam({ name: 'assignment_id', type: Number })
  @ApiParam({ name: 'couriers_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'JourneyRoute encontrado',
    type: JourneyRoute,
  })
  @ApiResponse({ status: 404, description: 'JourneyRoute no encontrado' })
  findOne(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ): Promise<JourneyRoute> {
    return this.journeyRouteService.findOne(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  @Patch(':journey_route_id/:journeys_id/:assignment_id/:couriers_id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Actualizar un JourneyRoute' })
  @ApiParam({ name: 'journey_route_id', type: Number })
  @ApiParam({ name: 'journeys_id', type: Number })
  @ApiParam({ name: 'assignment_id', type: Number })
  @ApiParam({ name: 'couriers_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'JourneyRoute actualizado',
    type: JourneyRoute,
  })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  @ApiResponse({ status: 404, description: 'JourneyRoute no encontrado' })
  update(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
    @Body() updateDto: UpdateJourneyRouteDto,
  ): Promise<JourneyRoute> {
    return this.journeyRouteService.update(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
      updateDto,
    );
  }

  //x
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.journeyRouteService.remove(+id);
  }
}
