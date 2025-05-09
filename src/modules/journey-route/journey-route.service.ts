import {
  ConflictException,
  forwardRef,
  HttpException,
  HttpStatus,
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
import { JourneysService } from '../journeys/journeys.service';

@Injectable()
export class JourneyRouteService {
  constructor(
    @InjectRepository(JourneyRoute)
    private journeyRouteRepository: Repository<JourneyRoute>,
    @Inject(forwardRef(() => RouteService)) // Añadir forwardRef
    private routeService: RouteService,
    @Inject(forwardRef(() => JourneysService)) // Añadir referencia al servicio de Journeys
    private journeysService: JourneysService,
  ) {}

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
    await this.journeysService.updateStatus(
      journey.journeys_id,
      journey.assignment_id,
      journey.couriers_id,
      'en progreso',
    );
  }

  async findAll(): Promise<JourneyRoute[]> {
    return await this.journeyRouteRepository.find();
  }

  async findOne(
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

  async update(
    journey_route_id: number,
    journeys_id: number,
    assignment_id: number,
    couriers_id: number,
    updateDto: UpdateJourneyRouteDto,
  ): Promise<JourneyRoute> {
    // Validar existencia
    const existing = await this.findOne(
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
    const updated = await this.findOne(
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
    await this.journeysService.updateStatus(
      journeys_id,
      assignment_id,
      couriers_id,
      allVisited ? 'terminado' : 'en progreso',
    );
  }
}
