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
  // Agregar estas constantes al inicio de la clase JourneyService
  /* These lines of code are defining constants in the `JourneyService` class. These constants represent
rates used for calculating costs related to package delivery. Here's what each constant represents: */
  private readonly BASE_RATE = 0.0004; // Tarifa base por km
  private readonly WEIGHT_RATE = 0.0005; // Tarifa por kg
  private readonly VOLUME_RATE = 0.0003; // Tarifa por m²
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

      // 1. Calcular volumen del paquete (altura * largo)
      const volume = pkg.height * pkg.length; // en metros cuadrados
      // 2. Calcular costo parcial basado en distancia y características
      const partial_cost = this.calculateShippingCost(
        journeyRoute.route.distance_km,
        pkg.weight,
        volume,
      );
      //El costo total del envío sería la suma de todos los costos parciales

      await this.serviceHistory.createHistory({
        package_id: pkg.package_id,
        branch_id: branch.branch_id,
        status:
          branch.branch_id === pkg.destination_branch.branch_id
            ? 'delivered'
            : 'in transit',
        date: new Date(),
        partial_cost,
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

  // Nuevo método para calcular costos
  private calculateShippingCost(
    distance: number,
    weight: number,
    volume: number,
  ): number {
    // Fórmula: (Base + Weight Cost + Volume Cost) * Distance
    const baseCost = this.BASE_RATE;
    const weightCost = weight * this.WEIGHT_RATE;
    const volumeCost = volume * this.VOLUME_RATE;

    return (baseCost + weightCost + volumeCost) * distance;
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
}
