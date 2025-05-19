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
  ApiBody,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { UpdateJourneyRouteDto } from './dto/update-journey-route.dto';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';

@ApiExtraModels(CreateJourneyDto, UpdateJourneyDto)
@ApiTags('Journeys', 'Gestión de Rutas')
//@ApiBearerAuth() // Indica que cada endpoint requiere token JWT (Swagger mostrara el candado)
@Controller('journeys')
export class JourneysController {
  constructor(private readonly journeysService: JourneysService) {}

  // ================== JOURNEY ==================

  @Post()
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('courier', 'admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Crear Journey',
    description:
      'Crea un nuevo registro de Journey, junto con sus rutas optimizadas journeyRoutes. Requiere rol courier o admin.',
  })
  @ApiBody({
    description: 'Datos para crear un Journey',
    type: CreateJourneyDto,
    examples: {
      viajeEnCurso: {
        summary: 'Viaje en curso sin fecha de fin',
        value: {
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          start_time: '2025-05-18T08:00:00Z',
          // end_time es opcional y se deja fuera para indicar que aún no terminó
          status: 'en progreso',
        },
      },
      viajeTerminado: {
        summary: 'Viaje ya finalizado',
        value: {
          journeys_id: 2,
          assignment_id: 9,
          couriers_id: 3,
          start_time: '2025-05-15T09:30:00Z',
          end_time: '2025-05-15T12:45:00Z',
          status: 'terminado',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Journey creado exitosamente',
    type: Journeys,
    content: {
      'application/json': {
        example: {
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          start_time: '2025-05-18T08:00:00Z',
          end_time: null,
          status: 'en progreso',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Solicitud inválida: campos faltantes o mal formateados',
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
  @ApiOperation({
    summary: 'Listar todos los Journeys',
    description:
      'Devuelve un arreglo con todos los registros de Journey existentes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de Journeys',
    type: [Journeys],
    content: {
      'application/json': {
        example: [
          {
            journeys_id: 1,
            assignment_id: 7,
            couriers_id: 2,
            start_time: '2025-05-18T08:00:00Z',
            end_time: null,
            status: 'en progreso',
          },
          {
            journeys_id: 2,
            assignment_id: 9,
            couriers_id: 3,
            start_time: '2025-05-15T09:30:00Z',
            end_time: '2025-05-15T12:45:00Z',
            status: 'terminado',
          },
        ],
      },
    },
  })
  findAll() {
    return this.journeysService.findAll();
  }

  //couriers_id se obtiene del logeo
  @Get('journey/:journeys_id/assignment/:assignment_id/courier/:couriers_id')
  //@UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Obtener un Journey por clave compuesta',
    description:
      'Retorna el Journey que coincide con los valores de ruta: journeys_id, assignment_id y couriers_id',
  })
  @ApiParam({
    name: 'journeys_id',
    type: Number,
    description: 'ID del Journey',
    example: 1,
  })
  @ApiParam({
    name: 'assignment_id',
    type: Number,
    description: 'ID del Assignment asociado',
    example: 7,
  })
  @ApiParam({
    name: 'couriers_id',
    type: Number,
    description: 'ID del Courier (extraido del token JWT)',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Journey encontrado',
    type: Journeys,
    content: {
      'application/json': {
        example: {
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          start_time: '2025-05-18T08:00:00Z',
          end_time: null,
          status: 'en progreso',
        },
      },
    },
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

  @Patch('journey/:journeys_id/assignment/:assignment_id/courier/:couriers_id')
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('courier', 'admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Actualizar un Journey existente',
    description:
      'Modifica uno o más campos del Journey identificado por la clave compuesta.',
  })
  @ApiParam({
    name: 'journeys_id',
    type: Number,
    description: 'ID del Journey a actualizar',
    example: 1,
  })
  @ApiParam({
    name: 'assignment_id',
    type: Number,
    description: 'ID del Assignment asociado',
    example: 7,
  })
  @ApiParam({
    name: 'couriers_id',
    type: Number,
    description: 'ID del Courier (extraido del token JWT)',
    example: 2,
  })
  @ApiBody({
    description: 'Datos para actualizar el Journey (campos opcionales)',
    type: UpdateJourneyDto,
    examples: {
      agregarEndTime: {
        summary: 'Agregar fecha de fin y cambiar estado',
        value: {
          end_time: '2025-05-18T10:30:00Z',
          status: 'terminado',
        },
      },
      soloActualizarEstado: {
        summary: 'Solo cambiar estado',
        value: {
          status: 'terminado',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Journey actualizado exitosamente',
    type: Journeys,
    content: {
      'application/json': {
        example: {
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          start_time: '2025-05-18T08:00:00Z',
          end_time: '2025-05-18T10:30:00Z',
          status: 'terminado',
        },
      },
    },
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

  //============== JOURNEY ROUTE ==============

  @Post('journey-route')
  //@UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Crear nueva JourneyRoute',
    description: 'Crea una ruta asociada a un Journey ya existente',
  })
  @ApiBody({
    description: 'Datos para crear una JourneyRoute',
    type: CreateJourneyRouteDto,
    examples: {
      rutaSinCamposOpcionales: {
        summary: 'Ruta sin visited ni active_plan',
        value: {
          journey_route_id: 5,
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          routes_id: 12,
          position: 1,
          planned_at: '2025-05-20T14:00:00Z',
        },
      },
      rutaCompleta: {
        summary: 'Ruta con todos los campos',
        value: {
          journey_route_id: 6,
          journeys_id: 2,
          assignment_id: 9,
          couriers_id: 3,
          routes_id: 15,
          position: 2,
          visited: false,
          active_plan: true,
          planned_at: '2025-05-21T09:30:00Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'JourneyRoute creada exitosamente',
    type: JourneyRoute,
    content: {
      'application/json': {
        example: {
          journey_route_id: 5,
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          routes_id: 12,
          position: 1,
          visited: false,
          active_plan: true,
          planned_at: '2025-05-20T14:00:00Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos para JourneyRoute',
  })
  async createJourneyRoute(@Body() createDto: CreateJourneyRouteDto) {
    return this.journeysService.createJourneyRoute(createDto);
  }

  @Get('journey-route')
  //@UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Listar todas las JourneyRoutes',
    description:
      'Devuelve un arreglo con todas las rutas JourneyRoute existentes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de JourneyRoutes',
    type: [JourneyRoute],
    content: {
      'application/json': {
        example: [
          {
            journey_route_id: 5,
            journeys_id: 1,
            assignment_id: 7,
            couriers_id: 2,
            routes_id: 12,
            position: 1,
            visited: false,
            active_plan: true,
            planned_at: '2025-05-20T14:00:00Z',
          },
          {
            journey_route_id: 6,
            journeys_id: 2,
            assignment_id: 9,
            couriers_id: 3,
            routes_id: 15,
            position: 2,
            visited: true,
            active_plan: false,
            planned_at: '2025-05-21T09:30:00Z',
          },
        ],
      },
    },
  })
  getJourneyRoutes() {
    return this.journeysService.findAllJourneyRoute();
  }

  //@UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Listar todas las JourneyRoutes de un Journey',
    description:
      'Devuelve un arreglo con todas las JourneyRoutes asociadas al Journey indicado por journeys_id, assignment_id y couriers_id.',
  })
  @ApiParam({
    name: 'journeys_id',
    type: Number,
    description: 'ID del Journey padre',
    example: 1,
  })
  @ApiParam({
    name: 'assignment_id',
    type: Number,
    description: 'ID del Assignment asociado',
    example: 7,
  })
  @ApiParam({
    name: 'couriers_id',
    type: Number,
    description: 'ID del Courier (extraído del token JWT)',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de JourneyRoutes encontrada',
    type: [JourneyRoute],
    content: {
      'application/json': {
        example: [
          {
            journey_route_id: 5,
            journeys_id: 1,
            assignment_id: 7,
            couriers_id: 2,
            routes_id: 12,
            position: 1,
            visited: false,
            active_plan: true,
            planned_at: '2025-05-20T14:00:00Z',
          },
          {
            journey_route_id: 6,
            journeys_id: 1,
            assignment_id: 7,
            couriers_id: 2,
            routes_id: 15,
            position: 2,
            visited: true,
            active_plan: false,
            planned_at: '2025-05-21T09:30:00Z',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Journey o JourneyRoutes no encontradas',
  })
  @Get(
    'get-journey-route/journey/:journeys_id/assignment/:assignment_id/courier/:couriers_id',
  )
  async getAllInJourney(
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ): Promise<JourneyRoute[]> {
    return await this.journeysService.findByJourney(
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  @Get(
    'journeyRoute/:journey_route_id/journey/:journeys_id/assignment/:assignment_id/courier/:couriers_id',
  )
  //@UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: 'Obtener JourneyRoute por clave compuesta',
    description:
      'Retorna la JourneyRoute que coincide con journey_route_id, journeys_id, assignment_id y couriers_id',
  })
  @ApiParam({
    name: 'journey_route_id',
    type: Number,
    description: 'ID de la JourneyRoute',
    example: 5,
  })
  @ApiParam({
    name: 'journeys_id',
    type: Number,
    description: 'ID del Journey asociado',
    example: 1,
  })
  @ApiParam({
    name: 'assignment_id',
    type: Number,
    description: 'ID del Assignment asociado',
    example: 7,
  })
  @ApiParam({
    name: 'couriers_id',
    type: Number,
    description: 'ID del Courier (extraido del token JWT)',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'JourneyRoute encontrada',
    type: JourneyRoute,
    content: {
      'application/json': {
        example: {
          journey_route_id: 5,
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          routes_id: 12,
          position: 1,
          visited: false,
          active_plan: true,
          planned_at: '2025-05-20T14:00:00Z',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'JourneyRoute no encontrada' })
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

  @Patch(
    'journeyRoute/:journey_route_id/journey/:journeys_id/assignment/:assignment_id/courier/:couriers_id',
  )
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('courier', 'admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Actualizar JourneyRoute existente',
    description: 'Modifica uno o mas campos de la JourneyRoute indicada',
  })
  @ApiParam({
    name: 'journey_route_id',
    type: Number,
    description: 'ID de la JourneyRoute a actualizar',
    example: 5,
  })
  @ApiParam({
    name: 'journeys_id',
    type: Number,
    description: 'ID del Journey asociado',
    example: 1,
  })
  @ApiParam({
    name: 'assignment_id',
    type: Number,
    description: 'ID del Assignment asociado',
    example: 7,
  })
  @ApiParam({
    name: 'couriers_id',
    type: Number,
    description: 'ID del Courier (extraido del token JWT)',
    example: 2,
  })
  @ApiBody({
    description: 'Datos opcionales para actualizar la JourneyRoute',
    type: UpdateJourneyRouteDto,
    examples: {
      marcarComoVisitada: {
        summary: 'Marcar ruta como visitada',
        value: {
          visited: true,
        },
      },
      desactivarPlan: {
        summary: 'Desactivar plan en esta ruta',
        value: {
          active_plan: false,
        },
      },
      cambiarPlannedAt: {
        summary: 'Modificar fecha u hora planificada',
        value: {
          planned_at: '2025-05-20T16:00:00Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'JourneyRoute actualizada exitosamente',
    type: JourneyRoute,
    content: {
      'application/json': {
        example: {
          journey_route_id: 5,
          journeys_id: 1,
          assignment_id: 7,
          couriers_id: 2,
          routes_id: 12,
          position: 1,
          visited: true,
          active_plan: false,
          planned_at: '2025-05-20T16:00:00Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Datos invalidos para JourneyRoute',
  })
  @ApiResponse({ status: 404, description: 'JourneyRoute no encontrada' })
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

  @Delete(
    'journeyRoute/:journey_route_id/journey/:journeys_id/assignment/:assignment_id/courier/:couriers_id',
  )
  //@UseGuards(JwtAuthGuard, RolesGuard)
  //@Roles('courier', 'admin')
  @ApiOperation({
    summary: 'Eliminar JourneyRoute',
    description:
      'Elimina una ruta específica de un Journey. Solo rutas no visitadas pueden borrarse',
  })
  @ApiParam({
    name: 'journey_route_id',
    type: Number,
    description: 'ID de la JourneyRoute a eliminar',
    example: 5,
  })
  @ApiParam({
    name: 'journeys_id',
    type: Number,
    description: 'ID del Journey asociado',
    example: 1,
  })
  @ApiParam({
    name: 'assignment_id',
    type: Number,
    description: 'ID del Assignment asociado',
    example: 7,
  })
  @ApiParam({
    name: 'couriers_id',
    type: Number,
    description: 'ID del Courier (extraido del token JWT)',
    example: 2,
  })
  @ApiResponse({
    status: 200,
    description: 'JourneyRoute eliminada exitosamente',
    content: {
      'application/json': {
        example: { message: 'JourneyRoute eliminada correctamente' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'JourneyRoute no encontrada o ya visitada',
  })
  @HttpCode(HttpStatus.OK)
  async deleteJourneyRoute(
    @Param('journey_route_id') journey_route_id: number,
    @Param('journeys_id') journeys_id: number,
    @Param('assignment_id') assignment_id: number,
    @Param('couriers_id') couriers_id: number,
  ) {
    await this.journeysService.deleteJourneyRoute(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );
    return { message: 'JourneyRoute eliminada correctamente' };
  }
}
