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

    @Inject(forwardRef(() => JourneyRouteService)) // Inyección correcta
    private journeyRouteService: JourneyRouteService,

    @Inject(forwardRef(() => JourneysService))
    private journeysService: JourneysService,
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
    // Solo recalcular todos los viajes activos si la ruta está activa
    if (route.isActive) {
      await this.recalculateAllActiveJourneys();
    }

    return 'Ruta creada exitosamente';
  }

  private async recalculateAllActiveJourneys(): Promise<void> {
    // Obtener todos los viajes en progreso
    const activeJourneys = await this.journeysService.findAllActive();

    for (const journey of activeJourneys) {
      try {
        // 1. Eliminar rutas pendientes del viaje
        await this.journeyRouteRepo.delete({
          journeys_id: journey.journeys_id,
          assignment_id: journey.assignment_id,
          couriers_id: journey.couriers_id,
          visited: false,
        });

        // 2. Recalcular rutas óptimas
        const newRouteIds = await this.journeysService.calculateOptimalRoutes({
          journeys_id: journey.journeys_id,
          assignment_id: journey.assignment_id,
          couriers_id: journey.couriers_id,
          start_time: journey.start_time,
          status: journey.status,
          end_time: journey.end_time,
        });

        // 3. Filtrar rutas ya visitadas en ESTE viaje
        const existingRoutes = await this.journeyRouteRepo.find({
          where: {
            journeys_id: journey.journeys_id,
            assignment_id: journey.assignment_id,
            couriers_id: journey.couriers_id,
          },
        });

        const visitedRouteIds = existingRoutes
          .filter((jr) => jr.visited)
          .map((jr) => jr.routes_id);

        const filteredIds = newRouteIds.filter(
          (id) => !visitedRouteIds.includes(id),
        );

        // 4. Crear nuevas journeyRoutes si hay rutas válidas
        if (filteredIds.length > 0) {
          await this.journeyRouteService.createMultiple(journey, filteredIds);
        } else {
          // Marcar viaje como terminado si no hay rutas pendientes
          await this.journeysService.updateStatus(
            journey.journeys_id,
            journey.assignment_id,
            journey.couriers_id,
            'terminado',
          );
        }
      } catch (error) {
        console.error(
          `Error recalculando journey ${journey.journeys_id}:`,
          error,
        );
      }
    }
  }

  private async recalculateAffectedJourneys(routeId: number): Promise<void> {
    // 1) Sacar la lista de viajes afectados y eliminar de inmediato sus JR de esta ruta
    const affectedJR = await this.journeyRouteRepo.find({
      where: { route: { routes_id: routeId } },
      relations: ['journey'],
    });

    const journeysKeys = new Set(
      affectedJR.map(
        (jr) =>
          `${jr.journey.journeys_id}|${jr.journey.assignment_id}|${jr.journey.couriers_id}`,
      ),
    );

    // Eliminar TODOS los JR que referencian esta routeId con visited=false
    await this.journeyRouteRepo.delete({
      route: { routes_id: routeId },
      visited: false,
    });

    // Marcar como inactive_plan los históricos (visited===true)
    const visitedToClose = affectedJR.filter((jr) => jr.visited);
    if (visitedToClose.length) {
      await this.journeyRouteRepo.save(
        visitedToClose.map((jr) => ({ ...jr, active_plan: false })),
      );
    }

    // 2) Para cada viaje afectado, reprocesar su historial y plan actual
    for (const key of journeysKeys) {
      const [journeys_id, assignment_id, couriers_id] = key
        .split('|')
        .map(Number);

      // Obtener TODOS los JR del viaje
      const allJR = await this.journeyRouteRepo.find({
        where: { journeys_id, assignment_id, couriers_id },
      });

      // Marcar inactive_plan en los visitados activos
      const toClose = allJR.filter((jr) => jr.visited && jr.active_plan);
      if (toClose.length) {
        await this.journeyRouteRepo.save(
          toClose.map((jr) => ({ ...jr, active_plan: false })),
        );
      }

      // Eliminar pendientes
      await this.journeyRouteRepo.delete({
        journeys_id,
        assignment_id,
        couriers_id,
        visited: false,
      });

      // Recalcular rutas óptimas
      const journey = await this.journeysService.findOne(
        journeys_id,
        assignment_id,
        couriers_id,
      );
      let newIds = await this.journeysService.calculateOptimalRoutes({
        journeys_id,
        assignment_id,
        couriers_id,
        start_time: journey.start_time,
        status: journey.status,
        end_time: journey.end_time,
      });

      // Filtrar rutas ya presentes en el historial
      const visitedRouteIds = allJR
        .filter((jr) => jr.visited)
        .map((jr) => jr.routes_id);

      newIds = Array.from(
        new Set(newIds.filter((id) => !visitedRouteIds.includes(id))),
      );

      // Crear nuevas journeyRoutes
      await this.journeyRouteService.createMultiple(journey, newIds);
    }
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

    if (!route.isActive) {
      throw new HttpException(
        'La ruta está desactivada',
        HttpStatus.BAD_REQUEST,
      );
    }

    //Validaciones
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

    //Aplicar cambios
    if (updateRoute.startBranch !== undefined) {
      // cargar y asignar nuevo startBranch
      route.startBranch = await this.loadAndValidateBranch(
        updateRoute.startBranch,
      );
    }

    if (updateRoute.endBranch !== undefined) {
      route.endBranch = await this.loadAndValidateBranch(updateRoute.endBranch);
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

    //Guarda los cambios
    await this.routeRepo.save(route);

    //Recalcular todos los JourneyRoute afectados
    await this.recalculateAffectedJourneys(id);

    return this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
  }

  async deleteRoute(routeId: number): Promise<void> {
    //Validar si la ruta existe
    const route = await this.routeRepo.findOneBy({ routes_id: routeId });
    if (!route) {
      throw new HttpException('Route not found', HttpStatus.NOT_FOUND);
    }

    route.isActive = false;
    await this.routeRepo.save(route);

    //  Recalcular historial y plan actual
    await this.recalculateAffectedJourneys(routeId);
  }

  //Para cargar y validar que una Branch exista y esté activa
  private async loadAndValidateBranch(branches_id: number) {
    const b = await this.BranchRepo.findOne({ where: { branches_id } });
    if (!b)
      throw new HttpException('Sucursal no encontrada', HttpStatus.NOT_FOUND);
    if (!b.isActive)
      throw new HttpException('Sucursal inactiva', HttpStatus.BAD_REQUEST);
    return b;
  }
  //Lo usa el servicio journey-route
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
}
