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
import { JourneysService } from './journeys.service';
import { CreateJourneyDto } from './dto/create-journey.dto';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { Journeys } from 'src/database/entities/journeys.entity';
import { Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { UpdateJourneyRouteDto } from './dto/update-journey-route.dto';

@ApiExtraModels(CreateJourneyDto, UpdateJourneyDto)
@ApiTags('Journeys')
//@ApiBearerAuth() // Para indicar que se necesita token JWT en Swagger UI
@Controller('journeys')
export class JourneysController {
  constructor(private readonly journeysService: JourneysService) {}

  @Post()
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear nuevo Journey' })
  @ApiResponse({
    status: 201,
    description: 'Journey creado exitosamente',
    type: Journeys,
  })
  @ApiResponse({
    status: 409,
    description: 'Conflicto: Journey con esta clave ya existe',
  })
  create(@Body() createJourneyDto: CreateJourneyDto) {
    return this.journeysService.create(createJourneyDto);
  }

  @Get()
  //@UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Listar todos los Journeys' })
  @ApiResponse({
    status: 200,
    description: 'Lista de Journeys',
    type: [Journeys],
  })
  findAll() {
    return this.journeysService.findAll();
  }

  @Get(':journeys_id/:assignment_id/:couriers_id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Obtener un Journey por clave compuesta' })
  @ApiParam({ name: 'journeys_id', type: Number })
  @ApiParam({ name: 'assignment_id', type: Number })
  @ApiParam({ name: 'couriers_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Journey encontrado',
    type: Journeys,
  })
  @ApiResponse({
    status: 404,
    description: 'Journey no encontrado',
  })
  findOne(
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ): Promise<Journeys> {
    return this.journeysService.findOne(
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  @Patch(':journeys_id/:assignment_id/:couriers_id')
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Actualizar un Journey' })
  @ApiParam({ name: 'journeys_id', type: Number })
  @ApiParam({ name: 'assignment_id', type: Number })
  @ApiParam({ name: 'couriers_id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Journey actualizado',
    type: Journeys,
  })
  @ApiResponse({
    status: 400,
    description: 'Datos de actualización inválidos',
  })
  @ApiResponse({
    status: 404,
    description: 'Journey no encontrado',
  })
  update(
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
    @Body() updateJourneyDto: UpdateJourneyDto,
  ) {
    return this.journeysService.update(
      journeys_id,
      assignment_id,
      couriers_id,
      updateJourneyDto,
    );
  }

  /*
    @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar (desactivar) un Journey' })
  @ApiParam({ name: 'journeys_id', type: Number })
  @ApiParam({ name: 'assignment_id', type: Number })
  @ApiParam({ name: 'couriers_id', type: Number })
  @ApiResponse({ status: 204, description: 'Journey eliminado' })
  @ApiResponse({ status: 404, description: 'Journey no encontrado' })
  remove(@Param('id') journey_id: number) {
    return this.journeysService.remove(journey_id);
  }
  */
  //Apartado de JourneyRoute

  @Get('journey-route')
  //@UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Listar todos los JourneyRoutes' })
  @ApiResponse({
    status: 200,
    description: 'Lista de JourneyRoutes',
    type: [JourneyRoute],
  })
  getJourneyRoutes() {
    return this.journeysService.findAllJourneyRoute();
  }

  @Get(':journey_route_id/:journeys_id/:assignment_id/:couriers_id')
  //@UseGuards(JwtAuthGuard)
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
  findOneJourneyRoute(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ): Promise<JourneyRoute> {
    return this.journeysService.findOneJourneyRoute(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  @Patch(':journey_route_id/:journeys_id/:assignment_id/:couriers_id')
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('admin')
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
  updateJourneyRoute(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
    @Body() updateDto: UpdateJourneyRouteDto,
  ): Promise<JourneyRoute> {
    return this.journeysService.updateJourneyRoute(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
      updateDto,
    );
  }
}
