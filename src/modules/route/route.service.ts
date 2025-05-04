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
import { CreateJourneyDto } from '../journeys/dto/create-journey.dto';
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

  async deleteRoute(id: number): Promise<HttpException> {
    const findRoute = await this.routeRepo.findOne({
      where: { routes_id: id },
    });

    if (!findRoute) {
      throw new HttpException(
        'the route does not exists',
        HttpStatus.NOT_FOUND,
      );
    }

    findRoute.isActive = false;
    await this.routeRepo.save(findRoute);

    // Disparar evento para recalcular Journeys afectados
    await this.recalculateAffectedJourneys(id);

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

  private async recalculateAffectedJourneys(routeId: number): Promise<void> {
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
  }
}
