import {
  forwardRef,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { newRouteRequest } from './dto/create-route.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Route } from 'src/database/entities/route.entity';
import { In, Repository } from 'typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { UpdateRoute } from './dto/updateRoute.dto';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { ModuleRef } from '@nestjs/core';
import { JourneysService } from '../journeys/journeys.service';
import { JourneyRouteService } from '../journey-route/journey-route.service';
@Injectable()
export class RouteService {
  constructor(
    @InjectRepository(Branch)
    private BranchRepo: Repository<Branch>,
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
    @InjectRepository(JourneyRoute)
    private journeyRouteRepo: Repository<JourneyRoute>,
    private moduleRef: ModuleRef,
    @Inject(forwardRef(() => JourneyRouteService)) // Inyección correcta
    private journeyRouteService: JourneyRouteService,
    @Inject(forwardRef(() => JourneysService))
    private readonly journeysService: JourneysService,
  ) {}

  async createRoute(newRouteDto: newRouteRequest): Promise<string> {
    const { startBranch: startId, endBranch: endId } = newRouteDto;

    const [startBranch, endBranch] = await Promise.all([
      this.BranchRepo.findOne({ where: { branches_id: startId } }),
      this.BranchRepo.findOne({ where: { branches_id: endId } }),
    ]);

    if (!startBranch || !endBranch) {
      throw new HttpException(
        'Una o ambas sucursales no existen',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (startId === endId) {
      throw new HttpException(
        'Las sucursales deben ser diferentes',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!startBranch.isActive || !endBranch.isActive) {
      throw new HttpException(
        'Ambas sucursales deben estar activas',
        HttpStatus.BAD_REQUEST,
      );
    }

    const existingRoute = await this.routeRepo.findOne({
      where: [
        {
          startBranch: { branches_id: startId },
          endBranch: { branches_id: endId },
          isActive: true,
        },
        {
          startBranch: { branches_id: endId },
          endBranch: { branches_id: startId },
          isActive: true,
        },
      ],
    });

    if (existingRoute) {
      throw new HttpException(
        'Ya existe una ruta activa entre estas sucursales',
        HttpStatus.BAD_REQUEST,
      );
    }

    const route = this.routeRepo.create({
      ...newRouteDto,
      startBranch,
      endBranch,
    });

    await this.routeRepo.save(route);

    return 'Ruta creada exitosamente';
  }

  async findOne(id: number): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });

    if (!route) {
      throw new HttpException('La ruta no existe', HttpStatus.BAD_REQUEST);
    }

    if (!route.isActive) {
      throw new HttpException(
        'La ruta seleccionada no es una ruta activa',
        HttpStatus.BAD_REQUEST,
      );
    }

    return route;
  }

  async findAll(): Promise<Route[]> {
    return await this.routeRepo.find({
      where: { isActive: true },
      relations: ['startBranch', 'endBranch'],
    });
  }

  async updatePartialRoute(id: number, updateRoute: UpdateRoute) {
    const route = await this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });

    if (!route) {
      throw new HttpException('La ruta no existe', HttpStatus.BAD_REQUEST);
    }

    if (route?.isActive === false) {
      throw new HttpException(
        'La ruta está desactivada',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (
      updateRoute.startBranch !== undefined &&
      updateRoute.endBranch !== undefined &&
      updateRoute.startBranch === updateRoute.endBranch
    ) {
      throw new HttpException(
        'La sucursal de inicio y fin deben ser diferentes',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (
      updateRoute.startBranch !== undefined &&
      updateRoute.endBranch !== undefined
    ) {
      const conflictingRoute = await this.routeRepo
        .createQueryBuilder('route')
        .leftJoinAndSelect('route.startBranch', 'startBranch')
        .leftJoinAndSelect('route.endBranch', 'endBranch')
        .where(
          '(startBranch.branches_id = :start AND endBranch.branches_id = :end) OR (startBranch.branches_id = :end AND endBranch.branches_id = :start)',
          {
            start: updateRoute.startBranch,
            end: updateRoute.endBranch,
          },
        )
        .andWhere('route.routes_id != :id', { id })
        .getOne();

      if (conflictingRoute) {
        throw new HttpException(
          'Ya existe una ruta entre esas dos sucursales',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    if (updateRoute.startBranch !== undefined) {
      const newStartBranch = await this.BranchRepo.findOne({
        where: { branches_id: updateRoute.startBranch },
      });

      if (!newStartBranch) {
        throw new NotFoundException('Sucursal de inicio no encontrada');
      }

      // Verificar que la sucursal de inicio esté activa
      if (newStartBranch.isActive === false) {
        throw new HttpException(
          'La sucursal de inicio no está habilitada',
          HttpStatus.BAD_REQUEST,
        );
      }

      route.startBranch = newStartBranch;
    }

    if (updateRoute.endBranch !== undefined) {
      const newEndBranch = await this.BranchRepo.findOne({
        where: { branches_id: updateRoute.endBranch },
      });

      if (!newEndBranch) {
        throw new NotFoundException('Sucursal de destino no encontrada');
      }

      if (newEndBranch.isActive === false) {
        throw new HttpException(
          'La sucursal de destino no está habilitada',
          HttpStatus.BAD_REQUEST,
        );
      }

      route.endBranch = newEndBranch;
    }

    if (updateRoute.distance !== undefined)
      route.distance = updateRoute.distance;
    if (updateRoute.traffic_pattern !== undefined)
      route.traffic_pattern = updateRoute.traffic_pattern;
    if (updateRoute.weather_condition !== undefined)
      route.weather_condition = updateRoute.weather_condition;
    if (updateRoute.status !== undefined) route.status = updateRoute.status;
    if (updateRoute.estimated_time !== undefined)
      route.estimated_time = updateRoute.estimated_time;

    await this.routeRepo.save(route);

    return this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
  }

  async deleteRoute(routeId: number): Promise<HttpException> {
    //Validar si la ruta existe
    const route = await this.routeRepo.findOneBy({ routes_id: routeId });
    if (!route) {
      throw new HttpException('Route not found', HttpStatus.NOT_FOUND);
    }

    route.isActive = false;
    await this.routeRepo.save(route);

    //Obtener todos los JourneyRoute que usaban esa ruta
    const affectedJR = await this.journeyRouteRepo.find({
      where: { routes_id: routeId },
      relations: ['journey'], //trae la entidad Journeys asociada a cada fila
    });

    //Determinar qué Viajes/Journeys están afectados
    /*
    -Recorre cada JourneyRoute afectado.

    -Construye una clave compuesta unica de tipo string para agrupar por viaje

    -Guarda en un Map solo una entrada por cada combinación (journeys_id, assignment_id, couriers_id)

    -Si la ruta aparecía varias veces en el mismo viaje o en distintos, la idea es recalcular cada viaje una sola vez
    */
    const journeysToRecalc = new Map<
      string,
      { journeys_id: number; assignment_id: number; couriers_id: number }
    >();
    for (const jr of affectedJR) {
      const key = `${jr.journey.journeys_id}|${jr.journey.assignment_id}|${jr.journey.couriers_id}`;
      journeysToRecalc.set(key, {
        journeys_id: jr.journey.journeys_id,
        assignment_id: jr.journey.assignment_id,
        couriers_id: jr.journey.couriers_id,
      });
    }

    //Recalcular y recrear los JourneyRoute de cada viaje
    for (const {
      journeys_id,
      assignment_id,
      couriers_id,
    } of journeysToRecalc.values()) {
      //Obtener el Journey completo incluyendo el start_time y status
      const journey = await this.journeysService.findOne(
        journeys_id,
        assignment_id,
        couriers_id,
      );

      //Simula/recupera las nuevas rutas optimas
      const newRouteIds = await this.journeysService.calculateOptimalRoutes({
        journeys_id,
        assignment_id,
        couriers_id,
        start_time: journey.start_time,
        status: journey.status,
        end_time: journey.end_time,
      });

      // Elimina todas las JourneyRoute actuales para ese Journey
      await this.journeyRouteRepo.delete({
        journeys_id,
        assignment_id,
        couriers_id,
      });

      // Crea de nuevo las JourneyRoute con las nuevas rutas calculadas
      await this.journeyRouteService.createMultiple(journey, newRouteIds);
    }

    // Disparar evento para recalcular Journeys afectados
    await this.recalculateAffectedJourneys(routeId);

    return new HttpException(
      'the route was deleted succesfully',
      HttpStatus.ACCEPTED,
    );
  }

  async findByIds(ids: number[]): Promise<Route[]> {
    const routes = await this.routeRepo.find({
      where: { routes_id: In(ids) },
    });

    if (routes.length !== ids.length) {
      const foundIds = routes.map((r) => r.routes_id);
      const missingIds = ids.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `Rutas no encontradas: ${missingIds.join(', ')}`,
      );
    }

    return routes;
  }

  /*  private async recalculateAffectedJourneys(routeId: number): Promise<void> {
    try {
      const affectedJourneyRoutes = await this.journeyRouteRepo.find({
        where: { route: { routes_id: routeId } },
        relations: ['journey'],
      });

      const journeysService = await this.moduleRef.get(JourneysService);

      for (const jr of affectedJourneyRoutes) {
        // Convertir entidad Journey a DTO
        const journeyDto: CreateJourneyDto = {
          journeys_id: jr.journey.journeys_id,
          assignment_id: jr.journey.assignment_id,
          couriers_id: jr.journey.couriers_id,
          start_time: jr.journey.start_time,
          status: jr.journey.status,
          // Campos opcionales si existen
          end_time: jr.journey.end_time,
        };

        const newRouteIds =
          await journeysService.calculateOptimalRoutes(journeyDto);
        await this.journeyRouteService.recreateRoutes(jr.journey, newRouteIds);
      }
    } catch (error) {
      throw new HttpException(
        'Error al recalcular rutas afectadas',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  } */

  private async recalculateAffectedJourneys(routeId: number): Promise<void> {
    try {
      // Buscamos todos los JourneyRoute que referencian la ruta desactivada
      const affectedJR = await this.journeyRouteRepo.find({
        where: { route: { routes_id: routeId } },
        relations: ['journey'], // carga la propiedad 'journey' de JourneyRoute, que esta en la relacion, en entities
      });

      // Construimos un map de viajes unicos
      const journeysToRecalc = new Map<
        string,
        {
          journeys_id: number;
          assignment_id: number;
          couriers_id: number;
        }
      >();
      for (const jr of affectedJR) {
        const key = `${jr.journey.journeys_id}|${jr.journey.assignment_id}|${jr.journey.couriers_id}`;
        journeysToRecalc.set(key, {
          journeys_id: jr.journey.journeys_id,
          assignment_id: jr.journey.assignment_id,
          couriers_id: jr.journey.couriers_id,
        });
      }

      // Para cada viaje, recalcular y recrear sus nuevas JourneyRoutes
      for (const {
        journeys_id,
        assignment_id,
        couriers_id,
      } of journeysToRecalc.values()) {
        const journey = await this.journeysService.findOne(
          journeys_id,
          assignment_id,
          couriers_id,
        );

        const newRouteIds = await this.journeysService.calculateOptimalRoutes({
          journeys_id,
          assignment_id,
          couriers_id,
          start_time: journey.start_time,
          status: journey.status,
          end_time: journey.end_time,
        });

        // Borra todas las JourneyRoute de este viaje:
        await this.journeyRouteRepo.delete({
          journeys_id,
          assignment_id,
          couriers_id,
        });
        // y vuelve a crearlas
        await this.journeyRouteService.createMultiple(journey, newRouteIds);
      }
    } catch (error) {
      // Comprobar el error de status 500, No doy a la segundo y es de chequear
      console.error(
        '‼ Error recalculando rutas para routeId=',
        routeId,
        error,
      );

      let errorMessage = 'Error desconocido al recalcular rutas';
      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      throw new HttpException(
        `Error al recalcular rutas afectadas: ${errorMessage}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
