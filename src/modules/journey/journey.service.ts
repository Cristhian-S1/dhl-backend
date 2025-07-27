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

  /* crea un nuevo Journey a partir de una asignación usando rutas optimizadas*/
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

    /* validar que exista la asignación*/
    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada');
    }

    // Validar que no exista un journey asociado ya
    if (assignment.journey) {
      throw new BadRequestException(
        'Ya existe un journey para esta asignación',
      );
    }

    /* obtener ID de inicio y destinos únicos*/
    const startId = assignment.branch.branch_id;
    const destIds = [
      ...new Set(
        assignment.packages.map((p) => p.destination_branch.branch_id),
      ),
    ];

    /*obtener el camino óptimo usando el optimizador*/
    const { ordered, adj, edgeByPair } = await this.optimizer.optimize(
      startId,
      destIds,
    );

    console.log(ordered);
    console.log(adj);
    console.log(edgeByPair);

    // PUEDEN PONER UN CONSOLE LOG DE ESTAS VARIABLES PARA APRECIAR EL CAMINO MAS OPTIMO

    /*crear el journey*/
    const journey = await this.journeyRepo.save(
      this.journeyRepo.create({
        assignment,
        start_time: new Date(),
      }),
    );

    /*crear journey-routes en orden*/
    for (let i = 0; i < ordered.length - 1; i++) {
      const from = ordered[i];
      const to = ordered[i + 1];

      const route = edgeByPair.get(`${from}-${to}`);
      // Validar que exista la ruta para el tramo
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

  /*retorna todos los journeys con sus asignaciones y rutas*/
  async findAll(): Promise<Journey[]> {
    return this.journeyRepo.find({
      relations: ['assignment', 'journeyRoutes'],
    });
  }

  /*retorna un journey específico por ID*/
  async findOne(journey_id: number): Promise<Journey> {
    const journey = await this.journeyRepo.findOne({
      where: { journey_id },
      relations: ['assignment', 'journeyRoutes'],
    });
    /*validar existencia del journey*/
    if (!journey) {
      throw new NotFoundException('Journey no encontrado');
    }

    return journey;
  }

  /*actualiza el estado de un journey*/
  async updateJourneyStatus(
    journey_id: number,
    dto: UpdateJourneyDto,
  ): Promise<Journey> {
    const journey = await this.journeyRepo.findOne({ where: { journey_id } });
    /*validar existencia*/
    if (!journey) {
      throw new NotFoundException('Journey no encontrado');
    }
    /*si ya está "in progress", no cambiar*/
    if (dto.status == 'in progress') return journey;

    journey.status = dto.status;
    journey.end_time = new Date();

    return this.journeyRepo.save(journey);
  }

  // JOURNEY-ROUTE
  /*crea una nueva relación Journey-Route*/
  async createJourneyRoute(dto: CreateJourneyRouteDto): Promise<JourneyRoute> {
    const journey = await this.journeyRepo.findOne({
      where: { journey_id: dto.journey_id },
    });

    /*validar journey*/
    if (!journey) throw new NotFoundException('Journey no encontrado');

    const route = await this.routeRepo.findOne({
      where: { route_id: dto.route_id, isActive: true },
    });
    /*validar que la ruta exista y esté activa*/
    if (!route) throw new NotFoundException('Ruta no encontrada o inactiva');

    const jr = this.journeyRouteRepo.create({
      journey,
      route,
      sequence: dto.sequence,
      isForward: dto.isForward ?? true, // por defecto true si no lo mandan
    });

    return await this.journeyRouteRepo.save(jr);
  }

  /*busca todas las rutas de un journey ordenadas por secuencia*/
  async findJourneyRoutesByJourney(
    journey_id: number,
  ): Promise<JourneyRoute[]> {
    return this.journeyRouteRepo.find({
      where: { journey: { journey_id } },
      relations: ['route'],
      order: { sequence: 'ASC' },
    });
  }
  /*marca una ruta como visitada y actualiza estado de paquetes y asignación*/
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

    /*validar existencia*/
    if (!journeyRoute) {
      throw new NotFoundException('JourneyRoute no encontrada');
    }

    /*no permitir marcar como no visitada*/
    if (journeyRoute.visited && dto.visited === false) {
      throw new BadRequestException(
        'No se puede marcar una ruta ya visitada como no visitada',
      );
    }

    /*si ya está marcada como visitada, no hacer nada*/
    if (journeyRoute.visited && dto.visited === true) {
      return journeyRoute;
    }

    /*marcar como visitada*/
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

      /*si ya está entregado se puede omitir*/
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

      //Si es la sucursal final, marcar como entregado
      if (branch.branch_id === pkg.destination_branch.branch_id) {
        pkg.status = 'delivered';
        await this.packageRepo.save(pkg);
      }
    }

    /*guardar ruta visitada*/
    await this.journeyRouteRepo.save(journeyRoute);
    const journey = journeyRoute.journey;

    /*verificar si todas las rutas fueron visitadas*/
    const totalRoutes = await this.journeyRouteRepo.count({
      where: { journey: { journey_id: journey.journey_id } },
    });

    const visitedRoutes = await this.journeyRouteRepo.count({
      where: {
        journey: { journey_id: journey.journey_id },
        visited: true,
      },
    });

    /*si todas fueron visitadas actualizar estado de la asignacion*/
    if (totalRoutes === visitedRoutes) {
      console.log('Actualizar Assignment', journey.assignment.assignment_id);
      await this.listAssignmentService.updateAssignment(
        journey.assignment.assignment_id,
        { status: 'completed' },
      );
    }

    return this.journeyRouteRepo.save(journeyRoute);
  }

  /*elimina una ruta de un journey si no ha sido visitada*/
  async removeJourneyRoute(id: number): Promise<{ msg: string }> {
    const exists = await this.journeyRouteRepo.findOne({ where: { id } });

    /*validar existencia*/
    if (!exists) throw new NotFoundException('JourneyRoute no encontrado');

    /*no se puede eliminar si ya fue visitada*/
    if (exists.visited) {
      throw new BadRequestException(
        'No puedes eliminar una JourneyRoute si ya fue visitada',
      );
    }

    await this.journeyRouteRepo.remove(exists);

    return { msg: 'Recorrido-Ruta eliminado correctamente' };
  }

  // src/modules/journey/journey.service.ts

  async recalculateJourneyRoutes(journey_id: number, newDestinationId: number) {
    // 1. Obtener journey con relaciones necesarias
    const journey = await this.journeyRepo.findOne({
      where: { journey_id },
      relations: [
        'assignment',
        'journeyRoutes',
        'journeyRoutes.route',
        'journeyRoutes.route.origin',
        'journeyRoutes.route.destination',
        'assignment.packages',
        'assignment.packages.destination_branch',
      ],
    });

    if (!journey) throw new NotFoundException('Journey no encontrado');

    // 2. Obtener todos los paquetes del assignment
    const packages = journey.assignment.packages;

    // 3. Determinar punto de inicio
    let startBranchId: number;
    let lastSequence = 0;

    // Obtener rutas visitadas ordenadas
    const visitedRoutes = journey.journeyRoutes
      .filter((route) => route.visited)
      .sort((a, b) => b.sequence - a.sequence);

    if (visitedRoutes.length > 0) {
      const lastRoute = visitedRoutes[0];
      startBranchId = lastRoute.isForward
        ? lastRoute.route.destination.branch_id
        : lastRoute.route.origin.branch_id;
      lastSequence = lastRoute.sequence;
    } else {
      // Obtener branch del assignment
      const assignment = await this.listAssignmentService.getAssignmentById(
        journey.assignment.assignment_id,
      );
      startBranchId = assignment.branch.branch_id;
    }

    // 4. Obtener destinos únicos SOLO de paquetes NO ENTREGADOS
    const deliveredPackageIds = packages
      .filter((pkg) => pkg.status === 'delivered')
      .map((pkg) => pkg.destination_branch.branch_id);

    const destinationIds = [
      ...new Set(
        packages
          .filter((pkg) => pkg.status !== 'delivered')
          .map((pkg) => pkg.destination_branch.branch_id),
      ),
    ];

    // 5. Asegurarse de incluir el nuevo destino si no está presente
    if (!destinationIds.includes(newDestinationId)) {
      destinationIds.push(newDestinationId);
    }

    // 6. Filtrar destinos ya visitados
    const pendingDestinationIds = destinationIds.filter(
      (id) => !deliveredPackageIds.includes(id) && id !== startBranchId,
    );

    // 7. Si no hay destinos pendientes, finalizar
    if (pendingDestinationIds.length === 0) {
      return;
    }

    // 8. Optimizar ruta
    const { ordered, edgeByPair } = await this.optimizer.optimize(
      startBranchId,
      pendingDestinationIds,
    );

    // 9. Crear nuevas journey-routes
    let sequenceCounter = lastSequence + 1;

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
        sequence: sequenceCounter++,
        isForward,
      });
    }

    // 10. Actualizar estado del assignment
    await this.listAssignmentService.updateAssignmentStatus(
      journey.assignment.assignment_id,
      'in progress',
    );
  }
}
