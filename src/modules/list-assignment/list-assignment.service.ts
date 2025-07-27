import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { CreateListAssignmentDto } from './dto/create-list-assignment.dto';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { DeliveryVan } from 'src/database/entities/delivery-van.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { UpdateListAssignmentDto } from './dto/update-list-assignment.dto';
import { JourneyService } from '../journey/journey.service';
import { Branch } from 'src/database/entities/branch.entity';
import { Package } from 'src/database/entities/package.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { HistoryPackageService } from '../history-package/history-package.service';

@Injectable()
export class ListAssignmentService {
  constructor(
    @InjectRepository(ListAssignment)
    private assignmentRepo: Repository<ListAssignment>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(DeliveryVan)
    private vanRepo: Repository<DeliveryVan>,
    @InjectRepository(JourneyRoute)
    private journeyRouteRepo: Repository<JourneyRoute>,
    @InjectRepository(Branch)
    private branchRepo: Repository<Branch>,
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,
    private readonly serviceJourney: JourneyService,
    private readonly serviceHistory: HistoryPackageService,
  ) {}

  async create(dto: CreateListAssignmentDto): Promise<ListAssignment> {
    // Validar courier
    const courier = await this.userRepo.findOne({
      where: { user_id: dto.courier_id, role: 'courier', isActive: true },
    });
    if (!courier) {
      throw new NotFoundException('Repartidor no encontrado o inactivo');
    }

    // Verificar que el courier no tenga otra asignación activa
    const existingAssignment = await this.assignmentRepo.findOne({
      where: {
        courier: { user_id: dto.courier_id },
        status: In(['pending', 'in progress']),
      },
      relations: ['courier'],
    });

    if (existingAssignment) {
      throw new ConflictException(
        'El repartidor ya tiene una asignación pendiente o en progreso',
      );
    }

    // Validar branch
    const branch = await this.branchRepo.findOne({
      where: { branch_id: dto.branch_id, isActive: true },
    });
    if (!branch) {
      throw new NotFoundException('Sucursal no encontrada o inactiva');
    }

    // Validar van
    const van = await this.vanRepo.findOne({
      where: { van_id: dto.van_id, isActive: true, isInUse: false },
      relations: ['branch'],
    });
    if (!van) {
      throw new NotFoundException('Van no encontrada, inactiva o ya en uso');
    }

    // Validar que la van esté asociada a una branch
    if (!van.branch) {
      throw new BadRequestException(
        'La van no está asociada a ninguna sucursal',
      );
    }

    // Validar que la van pertenezca a la misma branch
    if (van.branch.branch_id !== dto.branch_id) {
      throw new BadRequestException(
        'La van no pertenece a la sucursal indicada',
      );
    }

    // Crear la asignación
    const assignment = this.assignmentRepo.create({
      courier,
      van,
      branch,
      status: 'pending',
      created_at: new Date(),
    });

    //Marcar van como en uso
    van.isInUse = true;
    await this.vanRepo.save(van);

    return this.assignmentRepo.save(assignment);
  }

  async findAll(): Promise<ListAssignment[]> {
    return this.assignmentRepo.find({
      relations: ['courier', 'van', 'branch'],
      order: { created_at: 'DESC' },
    });
  }

  async findById(id: number): Promise<ListAssignment> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: id },
      relations: ['courier', 'van', 'branch', 'packages'],
    });

    if (!assignment) {
      throw new NotFoundException(`Asignación con ID ${id} no encontrada`);
    }

    return assignment;
  }

  async findActiveByCourier(courierId: number): Promise<ListAssignment | null> {
    const courier = await this.userRepo.findOne({
      where: { user_id: courierId, role: 'courier', isActive: true },
    });

    if (!courier) {
      throw new NotFoundException('Courier no encontrado o inactivo');
    }

    const assignment = await this.assignmentRepo.findOne({
      where: {
        courier: { user_id: courierId },
        status: In(['pending', 'in progress']),
      },
      relations: ['van', 'branch', 'packages'],
    });

    return assignment ?? null;
  }

  async updateAssignment(
    id: number,
    dto: UpdateListAssignmentDto,
  ): Promise<ListAssignment> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: id },
      relations: ['courier', 'van', 'van.branch', 'branch', 'journey'],
    });

    if (!assignment) throw new NotFoundException('Asignación no encontrada');

    const currentStatus = assignment.status;
    const nextStatus = dto.status ?? currentStatus;
    const isEditable = currentStatus === 'pending';

    // Validar transiciones de estado
    if (
      (currentStatus === 'in progress' && nextStatus === 'pending') ||
      (currentStatus === 'completed' && nextStatus !== 'completed')
    ) {
      throw new BadRequestException('Transición de estado no permitida');
    }

    // Validar edición de courier/van/branch y solo se permiten cambios en estado 'pending'
    if (!isEditable && (dto.courier_id || dto.van_id || dto.branch_id)) {
      throw new BadRequestException(
        'Solo se puede editar courier, van o sucursal en estado pendiente',
      );
    }

    // Actualizar courier  (solo en pending)
    if (dto.courier_id && isEditable) {
      const courier = await this.userRepo.findOne({
        where: { user_id: dto.courier_id, isActive: true },
      });
      if (!courier) throw new NotFoundException('Courier no encontrado');

      // Verificar que el nuevo repartidor no tenga asignaciones activas
      const hasOther = await this.assignmentRepo.findOne({
        where: [
          { courier: { user_id: dto.courier_id }, status: 'pending' },
          { courier: { user_id: dto.courier_id }, status: 'in progress' },
        ],
      });

      if (hasOther && hasOther.assignment_id !== assignment.assignment_id) {
        throw new BadRequestException(
          'Courier ya tiene otra asignación activa',
        );
      }

      assignment.courier = courier;
    }

    // Actualizar sucursal (solo en pending y sin paquetes asignados)
    if (
      dto.branch_id &&
      isEditable &&
      dto.branch_id !== assignment.branch.branch_id
    ) {
      const hasPackages = await this.packageRepo.count({
        where: { assignment: { assignment_id: assignment.assignment_id } },
      });

      if (hasPackages > 0) {
        throw new BadRequestException(
          'No se puede cambiar la sucursal si hay paquetes asignados',
        );
      }

      const newBranch = await this.branchRepo.findOne({
        where: { branch_id: dto.branch_id },
      });
      if (!newBranch) throw new NotFoundException('Sucursal no encontrada');
      assignment.branch = newBranch;
    }

    // Actualizar van (solo en pending)
    if (dto.van_id && isEditable) {
      const newVan = await this.vanRepo.findOne({
        where: { van_id: dto.van_id, isActive: true },
        relations: ['branch'],
      });

      if (!newVan) throw new NotFoundException('Van no encontrada');
      if (!newVan.branch)
        throw new BadRequestException('Van no tiene asociada una branch');

      // Validar que pertenece a la sucursal actual
      if (newVan.isInUse) throw new BadRequestException('Van ya está en uso');

      // Validar que esté en la misma sucursal que la asignación
      const currentBranchId = dto.branch_id ?? assignment.branch.branch_id;

      if (newVan.branch.branch_id !== currentBranchId) {
        throw new BadRequestException(
          'La van no pertenece a la sucursal de la asignación',
        );
      }

      // Liberar van anterior
      assignment.van.isInUse = false;
      await this.vanRepo.save(assignment.van);

      // Asignar van nueva
      newVan.isInUse = true;
      await this.vanRepo.save(newVan);

      assignment.van = newVan;
    }

    // Cambiar estado
    if (dto.status && dto.status !== currentStatus) {
      assignment.status = dto.status;

      if (dto.status === 'in progress') {
        const journey = await this.serviceJourney.createJourney(
          assignment.assignment_id,
        );
        assignment.journey = journey;

        // 1. Obtener los paquetes asignados
        const packages = await this.packageRepo.find({
          where: { assignment: { assignment_id: assignment.assignment_id } },
          relations: ['origin_branch'],
        });

        // 2. Actualizar su estado a 'in transit' y crear entrada en PackageHistory
        for (const pkg of packages) {
          pkg.status = 'in transit';
          await this.packageRepo.save(pkg);

          // Registrar en historial
          await this.serviceHistory.createHistory({
            package_id: pkg.package_id,
            branch_id: pkg.origin_branch.branch_id,
            status: 'in transit',
            date: new Date(),
            partial_cost: 0,
          });
        }
      }
      // Completar asignación (cambio a 'completed')
      if (dto.status === 'completed') {
        assignment.completed_at = new Date();

        let journey_id = assignment.journey.journey_id;

        // Completar journey asociado
        await this.serviceJourney.updateJourneyStatus(journey_id, {
          status: 'completed',
        });

        // Obtener última ruta del journey
        const journeyRoutes = await this.journeyRouteRepo.find({
          where: { journey: { journey_id: journey_id } },
          relations: ['route', 'route.destination', 'route.origin'],
          order: { sequence: 'DESC' },
          take: 1,
        });

        // Actualizar ubicación de la van (última sucursal visitada)
        const lastVisited = journeyRoutes[0];
        if (lastVisited?.route) {
          const arrivalBranch = lastVisited.isForward
            ? lastVisited.route.destination
            : lastVisited.route.origin;

          assignment.van.branch = arrivalBranch;
        }
        // Liberar van
        assignment.van.isInUse = false;
        await this.vanRepo.save(assignment.van);
      }
    }

    return this.assignmentRepo.save(assignment);
  }

  async deleteAssignment(id: number): Promise<{ msg: string }> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: id },
      relations: ['journey', 'van', 'packages'],
    });

    if (!assignment) {
      throw new NotFoundException('Asignación no encontrada');
    }

    // No se puede eliminar si tiene un journey asociado
    if (assignment.journey) {
      throw new BadRequestException(
        'No se puede eliminar: tiene journey asociado',
      );
    }

    // 1. Desasociar los paquetes de esta asignación
    if (assignment.packages && assignment.packages.length > 0) {
      const packageIds = assignment.packages.map((pkg) => pkg.package_id);

      await this.packageRepo
        .createQueryBuilder()
        .update()
        .set({ assignment: null })
        .whereInIds(packageIds)
        .execute();
    }

    // 2. Liberar van si está en uso
    if (assignment.van && assignment.van.isInUse) {
      assignment.van.isInUse = false;
      await this.vanRepo.save(assignment.van);
    }

    // 3. Eliminar la asignación
    await this.assignmentRepo.remove(assignment);
    return { msg: 'Lista eliminada correctamente (soft delete)' };
  }

  // src/modules/list-assignment/list-assignment.service.ts

  async getAssignmentById(id: number): Promise<ListAssignment> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: id },
      relations: ['branch'],
    });

    if (!assignment) {
      throw new NotFoundException(`Asignación con ID ${id} no encontrada`);
    }

    return assignment;
  }

  async updateAssignmentStatus(
    id: number,
    status: 'pending' | 'in progress' | 'completed',
  ) {
    await this.assignmentRepo.update(id, { status });
  }
}
