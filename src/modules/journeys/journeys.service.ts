import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJourneyDto } from './dto/create-journey.dto';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Journeys } from 'src/database/entities/journeys.entity';
import { Repository } from 'typeorm';
import { JourneyRouteService } from '../journey-route/journey-route.service';
import { Route } from 'src/database/entities/route.entity';

@Injectable()
export class JourneysService {
  constructor(
    @InjectRepository(Journeys)
    private journeyRepository: Repository<Journeys>,

    @InjectRepository(Route)
    private readonly routeRepository: Repository<Route>,

    @Inject(forwardRef(() => JourneyRouteService))
    private readonly journeyRouteService: JourneyRouteService,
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

    await this.journeyRouteService.createMultiple(
      savedJourney,
      optimalRouteIds,
    );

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
}
