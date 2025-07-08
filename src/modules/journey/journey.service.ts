import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { Journey } from 'src/database/entities/journey.entity';
import { Route } from 'src/database/entities/route.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { CreateJourneyRouteDto } from './dto/create-journey-route.dto';
import { UpdateVisitedDto } from './dto/update-journey-route.dto';
import { UpdateJourneyDto } from './dto/update-journey.dto';
import { Package } from 'src/database/entities/package.entity';
import { ListAssignmentService } from '../list-assignment/list-assignment.service';
import { HistoryPackageService } from '../history-package/history-package.service';
import { RouteOptimizerService } from '../optimizer/route-optimizer.service';

@Injectable()
export class JourneyService {
  constructor(
    @InjectRepository(JourneyRoute)
    private journeyRouteRepo: Repository<JourneyRoute>,
    @InjectRepository(Journey)
    private journeyRepo: Repository<Journey>,
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,
    @InjectRepository(ListAssignment)
    private assignmentRepo: Repository<ListAssignment>,
    @Inject(forwardRef(() => ListAssignmentService))
    private readonly listAssignmentService: ListAssignmentService,
    private readonly serviceHistory: HistoryPackageService,
    private readonly optimizer: RouteOptimizerService,
  ) {}

  async createJourney(assignment_id: number): Promise<Journey> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id },
      relations: [
        'van',
        'branch',
        'packages',
        'packages.origin_branch',
        'packages.destination_branch',
        'journey',
      ],
    });

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada');
    }

    if (assignment.journey) {
      throw new BadRequestException(
        'Ya existe un journey para esta asignación',
      );
    }

    // Metodo para crear los journey-routes
    // -->
    const startId = assignment.branch.branch_id;
    const destIds = [
      ...new Set(
        assignment.packages.map((p) => p.destination_branch.branch_id),
      ),
    ];

    // 2️⃣ usar el optimizador
    const { ordered, adj, edgeByPair } = await this.optimizer.optimize(
      startId,
      destIds,
    );

    console.log(ordered);
    console.log(adj);
    console.log(edgeByPair);

    // PUEDEN PONER UN CONSOLE LOG DE ESTAS VARIABLES PARA APRECIAR EL CAMINO MAS OPTIMO

    // 3️⃣ crear Journey
    const journey = await this.journeyRepo.save(
      this.journeyRepo.create({
        assignment,
        start_time: new Date(),
      }),
    );

    for (let i = 0; i < ordered.length - 1; i++) {
      const from = ordered[i];
      const to = ordered[i + 1];

      const route = edgeByPair.get(`${from}-${to}`);
      if (!route) {
        throw new InternalServerErrorException(
          `No se encontró la Route para el tramo ${from} → ${to}`,
        );
      }

      const isForward =
        route.origin.branch_id === from && route.destination.branch_id === to;

      await this.createJourneyRoute({
        journey_id: journey.journey_id,
        route_id: route.route_id,
        sequence: i + 1,
        isForward,
      });
    }

    return journey;
  }

  async findAll(): Promise<Journey[]> {
    return this.journeyRepo.find({
      relations: ['assignment', 'journeyRoutes'],
    });
  }

  async findOne(journey_id: number): Promise<Journey> {
    const journey = await this.journeyRepo.findOne({
      where: { journey_id },
      relations: ['assignment', 'journeyRoutes'],
    });

    if (!journey) {
      throw new NotFoundException('Journey no encontrado');
    }

    return journey;
  }

  async updateJourneyStatus(
    journey_id: number,
    dto: UpdateJourneyDto,
  ): Promise<Journey> {
    const journey = await this.journeyRepo.findOne({ where: { journey_id } });

    if (!journey) {
      throw new NotFoundException('Journey no encontrado');
    }

    if (dto.status == 'in progress') return journey;

    journey.status = dto.status;
    journey.end_time = new Date();

    return this.journeyRepo.save(journey);
  }

  // JOURNEY-ROUTE
  async createJourneyRoute(dto: CreateJourneyRouteDto): Promise<JourneyRoute> {
    const journey = await this.journeyRepo.findOne({
      where: { journey_id: dto.journey_id },
    });
    if (!journey) throw new NotFoundException('Journey no encontrado');

    const route = await this.routeRepo.findOne({
      where: { route_id: dto.route_id, isActive: true },
    });
    if (!route) throw new NotFoundException('Ruta no encontrada o inactiva');

    const jr = this.journeyRouteRepo.create({
      journey,
      route,
      sequence: dto.sequence,
      isForward: dto.isForward ?? true, // por defecto true si no lo mandan
    });

    return await this.journeyRouteRepo.save(jr);
  }

  async findJourneyRoutesByJourney(
    journey_id: number,
  ): Promise<JourneyRoute[]> {
    return this.journeyRouteRepo.find({
      where: { journey: { journey_id } },
      relations: ['route'],
      order: { sequence: 'ASC' },
    });
  }

  async updateJourneyRouteVisited(
    id: number,
    dto: UpdateVisitedDto,
  ): Promise<JourneyRoute> {
    const journeyRoute = await this.journeyRouteRepo.findOne({
      where: { id },
      relations: [
        'route',
        'route.origin',
        'route.destination',
        'journey',
        'journey.assignment',
      ],
    });

    if (!journeyRoute) {
      throw new NotFoundException('JourneyRoute no encontrada');
    }

    if (journeyRoute.visited && dto.visited === false) {
      throw new BadRequestException(
        'No se puede marcar una ruta ya visitada como no visitada',
      );
    }

    if (journeyRoute.visited && dto.visited === true) {
      return journeyRoute;
    }

    journeyRoute.visited = true;
    journeyRoute.visited_at = new Date();

    // Obtener todos los paquetes de la asignación
    let assignment_id = journeyRoute.journey.assignment.assignment_id;

    const packages = await this.packageRepo.find({
      where: {
        assignment: {
          assignment_id: assignment_id,
        },
      },
      relations: ['destination_branch', 'origin_branch'],
    });

    for (const pkg of packages) {
      const branch = journeyRoute.isForward
        ? journeyRoute.route.destination
        : journeyRoute.route.origin;

      // Si el paquete ya fue entregado, no hacer nada
      if (pkg.status === 'delivered') continue;

      await this.serviceHistory.createHistory({
        package_id: pkg.package_id,
        branch_id: branch.branch_id,
        status:
          branch.branch_id === pkg.destination_branch.branch_id
            ? 'delivered'
            : 'in transit',
        date: new Date(),
        partial_cost: 0, // puedes incluir lógica de costo si es necesario
      });

      // 2. Si es la sucursal final, marcar como entregado
      if (branch.branch_id === pkg.destination_branch.branch_id) {
        pkg.status = 'delivered';
        await this.packageRepo.save(pkg);
      }
    }

    // Verificar si se completaron todas las rutas del journey
    await this.journeyRouteRepo.save(journeyRoute);
    const journey = journeyRoute.journey;

    const totalRoutes = await this.journeyRouteRepo.count({
      where: { journey: { journey_id: journey.journey_id } },
    });

    const visitedRoutes = await this.journeyRouteRepo.count({
      where: {
        journey: { journey_id: journey.journey_id },
        visited: true,
      },
    });

    if (totalRoutes === visitedRoutes) {
      console.log('Actualizar Assignment', journey.assignment.assignment_id);
      await this.listAssignmentService.updateAssignment(
        journey.assignment.assignment_id,
        { status: 'completed' },
      );
    }

    return this.journeyRouteRepo.save(journeyRoute);
  }

  async removeJourneyRoute(id: number): Promise<{ msg: string }> {
    const exists = await this.journeyRouteRepo.findOne({ where: { id } });
    if (!exists) throw new NotFoundException('JourneyRoute no encontrado');

    if (exists.visited) {
      throw new BadRequestException(
        'No puedes eliminar una JourneyRoute si ya fue visitada',
      );
    }

    await this.journeyRouteRepo.remove(exists);

    return { msg: 'Recorrido-Ruta eliminado correctamente' };
  }

  async recalculateUnvisitedJourneyRoutes(): Promise<void> {
    const unvisitedRoutes = await this.journeyRouteRepo.find({
      where: { visited: false },
      relations: [
        'journey',
        'journey.assignment',
        'journey.assignment.packages',
        'journey.assignment.packages.destination_branch',
        'journey.assignment.branch',
        'route',
      ],
    });

    const journeysMap = new Map<number, JourneyRoute[]>();
    unvisitedRoutes.forEach((route) => {
      const journeyId = route.journey.journey_id;
      const routes = journeysMap.get(journeyId) ?? [];
      routes.push(route);
      journeysMap.set(journeyId, routes);
    });

    for (const [journeyId] of journeysMap.entries()) {
      const journey = await this.journeyRepo.findOne({
        where: { journey_id: journeyId },
        relations: [
          'assignment',
          'assignment.packages',
          'assignment.packages.destination_branch',
          'assignment.branch',
        ],
      });

      if (journey && journey.status === 'in progress') {
        const assignment = journey.assignment;
        if (!assignment || !assignment.branch) continue;

        // Filtrar paquetes sin destino y mapear IDs
        const destinationIds = assignment.packages
          .filter((pkg) => pkg.destination_branch) // Filtrar paquetes con destino definido
          .map((pkg) => pkg.destination_branch.branch_id);

        // Eliminar duplicados y verificar que haya destinos
        const uniqueDestinationIds = [...new Set(destinationIds)];
        if (uniqueDestinationIds.length === 0) continue;

        try {
          const { ordered } = await this.optimizer.optimize(
            assignment.branch.branch_id,
            uniqueDestinationIds,
          );
          await this.updateJourneyRouteSequence(journey, ordered);
        } catch (error) {
          console.error(
            `Error recalculando rutas para journey ${journeyId}:`,
            error,
          );
        }
      }
    }
  }

  private async updateJourneyRouteSequence(
    journey: Journey,
    ordered: number[],
  ): Promise<void> {
    try {
      await this.journeyRouteRepo
        .createQueryBuilder()
        .delete()
        .where('journey_id = :journeyId AND visited = false', {
          journeyId: journey.journey_id,
        })
        .execute();

      const newRoutes: JourneyRoute[] = [];
      let sequence = 1;

      for (let i = 0; i < ordered.length - 1; i++) {
        const from = ordered[i];
        const to = ordered[i + 1];

        const route = await this.routeRepo.findOne({
          where: [
            {
              origin: { branch_id: from },
              destination: { branch_id: to },
              isActive: true,
            },
            {
              origin: { branch_id: to },
              destination: { branch_id: from },
              isActive: true,
            },
          ],
        });

        if (!route) {
          console.warn(`No se encontró ruta activa entre ${from} y ${to}`);
          continue;
        }

        newRoutes.push(
          this.journeyRouteRepo.create({
            journey: { journey_id: journey.journey_id },
            route: { route_id: route.route_id },
            sequence: sequence++,
            visited: false,
          }),
        );
      }

      if (newRoutes.length > 0) {
        await this.journeyRouteRepo.save(newRoutes);
      }
    } catch (error) {
      console.error('Error actualizando secuencia de rutas:', error);
    }
  }
}
