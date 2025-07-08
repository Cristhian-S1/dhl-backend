import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { Not, Repository } from 'typeorm';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';
import { Journey } from 'src/database/entities/journey.entity';
import { JourneyService } from '../journey/journey.service';
import { RouteOptimizerService } from '../optimizer/route-optimizer.service';

@Injectable()
export class RouteService {
  constructor(
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
    @InjectRepository(Branch)
    private branchRepo: Repository<Branch>,
    @InjectRepository(Journey)
    private journeyRepo: Repository<Journey>,
    private readonly journeyService: JourneyService,
    private readonly optimizer: RouteOptimizerService,
  ) {}

  async create(createDto: CreateRouteDto): Promise<Route> {
    const { origin_id, destination_id } = createDto;

    if (origin_id === destination_id) {
      throw new HttpException(
        'Las sucursales deben ser distintas',
        HttpStatus.BAD_REQUEST,
      );
    }

    const [origin, destination] = await Promise.all([
      this.branchRepo.findOne({
        where: { branch_id: origin_id, isActive: true },
      }),
      this.branchRepo.findOne({
        where: { branch_id: destination_id, isActive: true },
      }),
    ]);

    if (!origin || !destination) {
      throw new NotFoundException(
        'Sucursal de origen o destino no encontrada o inactiva',
      );
    }

    const existingRoute = await this.routeRepo.findOne({
      where: [
        {
          origin: { branch_id: origin_id },
          destination: { branch_id: destination_id },
          isActive: true,
        },
        {
          origin: { branch_id: destination_id },
          destination: { branch_id: origin_id },
          isActive: true,
        },
      ],
      relations: ['origin', 'destination'],
    });

    if (existingRoute) {
      throw new HttpException(
        'Ya existe una ruta activa entre estas sucursales',
        HttpStatus.CONFLICT,
      );
    }

    const route = this.routeRepo.create({
      ...createDto,
      origin,
      destination,
    });

    //Recalculo
    await this.journeyService.recalculateUnvisitedJourneyRoutes();

    return await this.routeRepo.save(route);
  }

  async findAll(): Promise<Route[]> {
    return this.routeRepo.find({
      where: { isActive: true },
      relations: ['origin', 'destination'],
    });
  }

  async findOne(id: number): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true },
      relations: ['origin', 'destination'],
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada o inactiva');
    }

    return route;
  }
  async update(id: number, updateDto: UpdateRouteDto): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true },
      relations: ['origin', 'destination'],
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada o inactiva');
    }

    const { origin_id, destination_id } = updateDto;

    if (origin_id && destination_id && origin_id === destination_id) {
      throw new HttpException(
        'Sucursal de origen y destino deben ser distintas',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (origin_id || destination_id) {
      const newOrigin = origin_id
        ? await this.branchRepo.findOne({
            where: { branch_id: origin_id, isActive: true },
          })
        : route.origin;
      const newDestination = destination_id
        ? await this.branchRepo.findOne({
            where: { branch_id: destination_id, isActive: true },
          })
        : route.destination;

      if (!newOrigin || !newDestination) {
        throw new NotFoundException(
          'Sucursal nueva de origen o destino no encontrada o inactiva',
        );
      }

      const conflictingRoute = await this.routeRepo.findOne({
        where: [
          {
            origin: { branch_id: newOrigin.branch_id },
            destination: { branch_id: newDestination.branch_id },
            isActive: true,
            route_id: Not(id),
          },
          {
            origin: { branch_id: newDestination.branch_id },
            destination: { branch_id: newOrigin.branch_id },
            isActive: true,
            route_id: Not(id),
          },
        ],
        relations: ['origin', 'destination'],
      });

      if (conflictingRoute) {
        throw new HttpException(
          'Ya existe otra ruta activa entre estas sucursales',
          HttpStatus.CONFLICT,
        );
      }

      if (
        (origin_id || destination_id) &&
        (origin_id !== route.origin.branch_id ||
          destination_id !== route.destination.branch_id)
      ) {
        const affectedJourneys = await this.getAffectedJourneys(route);
        const allActiveRoutes = await this.routeRepo.find({
          where: { isActive: true },
          relations: ['origin', 'destination'],
        });

        const tempRoutes = allActiveRoutes.filter(
          (r) =>
            r.route_id !== id &&
            !(
              r.origin.branch_id === route.origin.branch_id &&
              r.destination.branch_id === route.destination.branch_id
            ),
        );

        for (const journey of affectedJourneys) {
          const { startBranchId, destinationIds } = journey;

          if (
            !this.optimizer.checkConnectivity(
              startBranchId,
              destinationIds,
              tempRoutes,
            )
          ) {
            throw new BadRequestException(
              `No se puede modificar la ruta porque dejaría destinos inalcanzables`,
            );
          }
        }
      }

      route.origin = newOrigin;
      route.destination = newDestination;
    }

    Object.assign(route, updateDto);

    //Recalculo
    await this.journeyService.recalculateUnvisitedJourneyRoutes();

    return this.routeRepo.save(route);
  }

  async remove(id: number): Promise<{ msg: string }> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true },
      relations: ['origin', 'destination'],
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada');
    }

    // SOLO verificar viajes con rutas NO VISITADAS
    const affectedJourneys = await this.getAffectedJourneys(route);
    const allActiveRoutes = await this.routeRepo.find({
      where: { isActive: true },
      relations: ['origin', 'destination'],
    });

    const tempRoutes = allActiveRoutes.filter((r) => r.route_id !== id);

    for (const journey of affectedJourneys) {
      const { startBranchId, destinationIds } = journey;

      if (
        !this.optimizer.checkConnectivity(
          startBranchId,
          destinationIds,
          tempRoutes,
        )
      ) {
        throw new BadRequestException(
          `No se puede eliminar la ruta porque dejaría destinos inalcanzables para el viaje ${journey.journeyId}`,
        );
      }
    }

    route.isActive = false;
    await this.routeRepo.save(route);

    // Recalcular solo rutas no visitadas
    await this.journeyService.recalculateUnvisitedJourneyRoutes();

    return { msg: 'Ruta desactivada exitosamente' };
  }

  private async getAffectedJourneys(route: Route): Promise<
    {
      journeyId: number;
      startBranchId: number;
      destinationIds: number[];
    }[]
  > {
    const journeys = await this.journeyRepo.find({
      where: { status: 'in progress' },
      relations: [
        'assignment',
        'assignment.packages',
        'assignment.packages.destination_branch',
        'assignment.branch',
        'journeyRoutes',
        'journeyRoutes.route', // Asegurar carga de relación
      ],
    });

    return journeys
      .filter(
        (journey) => journey.journeyRoutes.some((jr) => !jr.visited), // Solo journeys con rutas no visitadas
      )
      .map((journey) => {
        // Filtrar solo journeyRoutes no visitadas
        const unvisitedRoutes = journey.journeyRoutes.filter(
          (jr) => !jr.visited,
        );

        // Determinar punto de inicio actual (última ruta visitada)
        const visitedRoutes = journey.journeyRoutes
          .filter((jr) => jr.visited)
          .sort((a, b) => b.sequence - a.sequence);

        // Manejar caso donde la ruta puede estar eliminada
        const startBranchId =
          visitedRoutes.length > 0 && visitedRoutes[0].route
            ? visitedRoutes[0].route.destination.branch_id
            : journey.assignment.branch.branch_id;

        // Obtener destinos pendientes
        const destinationIds = [
          ...new Set(
            journey.assignment.packages
              .filter((pkg) => pkg.status !== 'delivered')
              .map((pkg) => pkg.destination_branch.branch_id),
          ),
        ];

        return {
          journeyId: journey.journey_id,
          startBranchId,
          destinationIds,
        };
      });
  }
}
