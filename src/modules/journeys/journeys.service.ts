import {
  BadRequestException,
  ConflictException,
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJourneyDto } from './dto/create-journey.dto';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Journeys } from 'src/database/entities/journeys.entity';
import { Repository } from 'typeorm';
import { Route } from 'src/database/entities/route.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { UpdateJourneyRouteDto } from './dto/update-journey-route.dto';
import { RouteService } from '../route/route.service';

@Injectable()
export class JourneysService {
  constructor(
    @InjectRepository(Journeys)
    private journeyRepository: Repository<Journeys>,

    @InjectRepository(JourneyRoute)
    private journeyRouteRepository: Repository<JourneyRoute>,

    @InjectRepository(Route)
    private routeRepository: Repository<Route>,

    @Inject(forwardRef(() => RouteService)) // Añadir forwardRef
    private routeService: RouteService,
  ) {}

  async create(createJourneyDto: CreateJourneyDto): Promise<Journeys> {
    //Validar por temas de la clave parcial que se ingresa manualmente
    const existingJourney = await this.journeyRepository.findOne({
      where: {
        journeys_id: createJourneyDto.journeys_id,
        assignment_id: createJourneyDto.assignment_id,
        couriers_id: createJourneyDto.couriers_id,
      },
    });

    if (existingJourney) {
      throw new ConflictException('Ya existe un Journey con este ID');
    }

    //Crear Journey
    const journey = this.journeyRepository.create(createJourneyDto);
    const savedJourney = await this.journeyRepository.save(journey);

    //Retorna las id simuladas de las rutas mas optimas que son [1,2,3]
    const optimalRouteIds = await this.calculateOptimalRoutes(createJourneyDto);

    await this.createMultiple(savedJourney, optimalRouteIds);

    return savedJourney;
  }

  async findAll(): Promise<Journeys[]> {
    return await this.journeyRepository.find();
  }

  async findOne(
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
  ): Promise<Journeys> {
    const journey = await this.journeyRepository.findOneBy({
      journeys_id,
      assignment_id,
      couriers_id,
    });

    if (!journey) {
      throw new NotFoundException(
        `Journey ${journeys_id}/${assignment_id}/${couriers_id} not found`,
      );
    }

    return journey;
  }

  async update(
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
    updateJourneyDto: UpdateJourneyDto,
  ): Promise<Journeys | null> {
    //Clave compuesta
    const journey = await this.journeyRepository.findOneBy({
      journeys_id,
      assignment_id,
      couriers_id,
    });

    //Validamos si esa journey a editar existe
    if (!journey) {
      throw new NotFoundException(
        `Journey ${journeys_id}/${assignment_id}/${couriers_id} not found`,
      );
    }

    //Si status cambia a terminado entonces se registra la fecha actual
    if (updateJourneyDto.status === 'terminado') {
      updateJourneyDto.end_time = new Date();
    }

    //Validar que end_time > start_time si se ingresa el end_time
    if (updateJourneyDto.end_time) {
      const newEnd = updateJourneyDto.end_time;
      if (newEnd < journey.start_time) {
        throw new BadRequestException(
          `end_time (${newEnd.toISOString()}) cannot be before start_time (${journey.start_time.toISOString()})`,
        );
      }
    }

    await this.journeyRepository.update(
      { journeys_id, assignment_id, couriers_id },
      updateJourneyDto,
    );

    return this.journeyRepository.findOneBy({
      journeys_id,
      assignment_id,
      couriers_id,
    });
  }

  public async calculateOptimalRoutes(
    dto: CreateJourneyDto,
  ): Promise<number[]> {
    // Obtener todas las rutas activas
    const routes = await this.routeRepository.find({
      where: { isActive: true },
    });

    // Extraer solo los IDs
    const routeIds = routes.map((r) => r.routes_id);

    // Barajar el array (Fisher–Yates shuffle)
    for (let i = routeIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [routeIds[i], routeIds[j]] = [routeIds[j], routeIds[i]];
    }

    // Opcional: si quieres un numero fijo de rutas, e.g. 3:
    // return routeIds.slice(0, 3);

    // Devolver todo el array barajado
    return routeIds;
  }

  async updateStatus(
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
    newStatus: 'en progreso' | 'terminado',
  ): Promise<void> {
    await this.journeyRepository.update(
      { journeys_id, assignment_id, couriers_id },
      { status: () => `'${newStatus}'` },
    );
  }

  async findAllActive(): Promise<Journeys[]> {
    return this.journeyRepository.find({
      where: { status: 'en progreso' },
    });
  }

  //Apartado de JourneyRoute

  async createMultiple(journey: Journeys, routeIds: number[]): Promise<void> {
    const unique = Array.from(new Set(routeIds));

    // Si no hay rutas nuevas, no hacer nada
    if (unique.length === 0) {
      return;
    }
    // Validar rutas activas
    const routes = await this.routeService.findByIds(unique);
    const inactiveRoutes = routes.filter((r) => !r.isActive);
    if (inactiveRoutes.length) {
      throw new HttpException(
        `Rutas inactivas: ${inactiveRoutes.map((r) => r.routes_id).join(', ')}`,
        HttpStatus.CONFLICT,
      );
    }

    // Obtener conteo existente
    const existingCount = await this.journeyRouteRepository.count({
      where: {
        journeys_id: journey.journeys_id,
        assignment_id: journey.assignment_id,
        couriers_id: journey.couriers_id,
      },
    });

    // Crear nuevos registros
    const journeyRoutes = unique.map((routeId, idx) => {
      const jrId = existingCount + idx + 1;

      return {
        journey_route_id: jrId,
        journeys_id: journey.journeys_id,
        assignment_id: journey.assignment_id,
        couriers_id: journey.couriers_id,
        routes_id: routeId,
        position: existingCount + idx + 1,
        planned_at: new Date(),
        visited: false,
        active_plan: true,
      };
    });

    await this.journeyRouteRepository.save(journeyRoutes);

    // Actualizar estado de la Journey a "en proceso"
    await this.updateStatus(
      journey.journeys_id,
      journey.assignment_id,
      journey.couriers_id,
      'en progreso',
    );
  }

  async findAllJourneyRoute(): Promise<JourneyRoute[]> {
    return await this.journeyRouteRepository.find();
  }

  async findOneJourneyRoute(
    journey_route_id: number,
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
  ): Promise<JourneyRoute> {
    const jr = await this.journeyRouteRepository.findOneBy({
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    });

    if (!jr) {
      throw new NotFoundException(
        `JourneyRoute ${journey_route_id}/${journeys_id}/${assignment_id}/${couriers_id} not found`,
      );
    }
    return jr;
  }

  async updateJourneyRoute(
    journey_route_id: number,
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
    updateDto: UpdateJourneyRouteDto,
  ): Promise<JourneyRoute> {
    // Validar existencia
    const existing = await this.findOneJourneyRoute(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );

    if (!existing) {
      throw new NotFoundException(
        `JourneyRoute ${journey_route_id}/${journeys_id}/${assignment_id}/${couriers_id} not found`,
      );
    }

    // Ejecuta el update con la clave compuesta
    await this.journeyRouteRepository.update(
      { journey_route_id, journeys_id, assignment_id, couriers_id },
      updateDto,
    );

    // Obtener la entidad actualizada
    const updated = await this.findOneJourneyRoute(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );

    // Verificar estado de la Journey solo si se marcó como visitado
    if (updateDto.visited === true) {
      await this.checkAndUpdateJourneyStatus(
        journeys_id,
        assignment_id,
        couriers_id,
      );
    }

    // Devuelve la entidad actualizada
    return updated;
  }

  private async checkAndUpdateJourneyStatus(
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
  ): Promise<void> {
    // Obtener todas las journey routes asociadas
    const allRoutes = await this.journeyRouteRepository.find({
      where: { journeys_id, assignment_id, couriers_id },
    });

    // Verificar si todas están visitadas
    const allVisited = allRoutes.every((route) => route.visited);

    // Actualizar estado de la Journey
    await this.updateStatus(
      journeys_id,
      assignment_id,
      couriers_id,
      allVisited ? 'terminado' : 'en progreso',
    );
  }
}
