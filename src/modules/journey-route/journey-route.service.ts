import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';
import { UpdateJourneyRouteDto } from './dto/update-journey-route.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RouteService } from '../route/route.service';
import { Journeys } from 'src/database/entities/journeys.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';

@Injectable()
export class JourneyRouteService {
  constructor(
    @InjectRepository(JourneyRoute)
    private journeyRouteRepository: Repository<JourneyRoute>,
    @Inject(forwardRef(() => RouteService)) // Añadir forwardRef
    private routeService: RouteService,
  ) {}

  async createMultipleForManualEntry(
    dto: CreateJourneyRouteDto,
  ): Promise<JourneyRoute> {
    // Validar que la ruta exista y esté activa
    const route = await this.routeService.findByIds([dto.routes_id]);

    const journeyRoute = this.journeyRouteRepository.create({
      journey: { journeys_id: dto.journeys_id }, // Asegurar que el Journey existe
      route: route[0],
      position: dto.position,
      planned_at: dto.planned_at,
    });

    return this.journeyRouteRepository.save(journeyRoute);
  }

  async createMultiple(journey: Journeys, routeIds: number[]): Promise<void> {
    // Validar que las rutas existan y estén activas
    const routes = await this.routeService.findByIds(routeIds);
    const inactiveRoutes = routes.filter((r) => !r.isActive);
    if (inactiveRoutes.length > 0) {
      throw new ConflictException(
        `Rutas inactivas: ${inactiveRoutes.map((r) => r.routes_id).join(', ')}`,
      );
    }

    //Contar cuantos JourneyRoute ya hay para este Journey
    const existingCount = await this.journeyRouteRepository.count({
      where: {
        journeys_id: journey.journeys_id,
        assignment_id: journey.assignment_id,
        couriers_id: journey.couriers_id,
      },
    });

    //Mapear los nuevos JourneyRoute con journey_route_id secuencial
    const journeyRoutes = routeIds.map((routeId, idx) => {
      // Genero un ID único por journey:
      const jrId = existingCount + idx + 1;

      return {
        // Clave parcial
        journey_route_id: jrId,

        // FK compuesta
        journeys_id: journey.journeys_id,
        assignment_id: journey.assignment_id,
        couriers_id: journey.couriers_id,

        // FK de ruta + relación (elige 1)
        routes_id: routeId,
        // route: routes.find(r => r.routes_id === routeId),

        position: idx + 1,
        planned_at: new Date(),
      };
    });

    //Guardar en bloque
    await this.journeyRouteRepository.save(journeyRoutes);
  }

  async findAll(): Promise<JourneyRoute[]> {
    return await this.journeyRouteRepository.find();
  }

  async findOne(id: number): Promise<JourneyRoute> {
    const journey_route = await this.journeyRouteRepository.findOne({
      where: { journey_route_id: id },
    });

    if (!journey_route) {
      throw new NotFoundException(`Journey Route with ID ${id} not found`);
    }
    return await journey_route;
  }

  async update(
    id: number,
    dto: UpdateJourneyRouteDto,
  ): Promise<JourneyRoute | null> {
    await this.journeyRouteRepository.update(id, dto);
    return this.findOne(id);
  }

  remove(id: number) {
    return `This action removes a #${id} journeyRoute`;
  }

  async recreateRoutes(
    journey: Journeys,
    newRouteIds: number[],
  ): Promise<void> {
    // Eliminar todas las rutas existentes del Journey
    await this.journeyRouteRepository.delete({
      journey: { journeys_id: journey.journeys_id },
    });

    // Crear nuevas rutas
    await this.createMultiple(journey, newRouteIds);
  }
}
