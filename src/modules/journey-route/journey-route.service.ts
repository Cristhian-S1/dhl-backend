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

  postTmp(createJourneyRouteDto: CreateJourneyRouteDto) {
    console.log('e');
  }

  async createMultiple(journey: Journeys, routeIds: number[]): Promise<void> {
    // Validar que las rutas existan y esten activas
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
      // Genero un ID unico por journey:
      const jrId = existingCount + idx + 1;

      return {
        // Clave parcial
        journey_route_id: jrId,

        // FK compuesta
        journeys_id: journey.journeys_id,
        assignment_id: journey.assignment_id,
        couriers_id: journey.couriers_id,

        // FK de ruta + relación (elige 1 de dos)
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

    // Devuelve la entidad actualizada
    return this.findOne(
      journey_route_id,
      journeys_id,
      assignment_id,
      couriers_id,
    );
  }

  remove(id: number) {
    return `This action removes a #${id} journeyRoute`;
  }

  //Por el momento no tocar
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
