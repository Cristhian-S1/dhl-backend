import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePackageDto } from './dto/create-package.dto';
import { Package } from 'src/database/entities/package.entity';
import { IsNull, Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { UpdatePackageDto } from './dto/update-package.dto';
import { JourneyService } from '../journey/journey.service';
import { ListAssignmentService } from '../list-assignment/list-assignment.service';
import { Journey } from 'src/database/entities/journey.entity';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';

@Injectable()
export class PackageService {
  constructor(
    @InjectRepository(ListAssignment)
    private assignmentRepo: Repository<ListAssignment>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(Branch)
    private branchRepo: Repository<Branch>,
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,

    @InjectRepository(Journey)
    private journeyRepo: Repository<Journey>,

    @InjectRepository(JourneyRoute)
    private journeyRouteRepo: Repository<JourneyRoute>,

    private readonly journeyService: JourneyService,
    private readonly listAssignmentService: ListAssignmentService,
  ) {}

  async createPackage(
    user_id: number,
    dto: CreatePackageDto,
  ): Promise<Package> {
    // 1. Buscar sender (remitente) por ID
    const sender = await this.userRepo.findOne({
      where: { user_id, isActive: true },
    });
    if (!sender) {
      throw new NotFoundException('Remitente no encontrado o inactivo');
    }

    // 2. Buscar receiver por email
    const receiver = await this.userRepo.findOne({
      where: { email: dto.receiver_email, isActive: true },
    });
    if (!receiver) {
      throw new NotFoundException(
        'Receptor con ese email no existe o está inactivo',
      );
    }

    // 3. Validar sucursales
    const [origin, destination] = await Promise.all([
      this.branchRepo.findOne({
        where: { branch_id: dto.origin_id, isActive: true },
      }),
      this.branchRepo.findOne({
        where: { branch_id: dto.destination_id, isActive: true },
      }),
    ]);

    if (!origin) {
      throw new NotFoundException(
        'Sucursal de origen no encontrada o inactiva',
      );
    }
    if (!destination) {
      throw new NotFoundException(
        'Sucursal de destino no encontrada o inactiva',
      );
    }

    // 4. Crear y guardar el paquete
    const pkg = this.packageRepo.create({
      sender,
      receiver,
      origin_branch: origin,
      destination_branch: destination,
      weight: dto.weight,
      height: dto.height,
      length: dto.length,
    });

    return this.packageRepo.save(pkg);
  }

  async findSentByUser(user_id: number): Promise<Package[]> {
    const user = await this.userRepo.findOne({
      where: { user_id: user_id, isActive: true },
    });
    if (!user)
      throw new NotFoundException('Remitente no encontrado o inactivo');

    return this.packageRepo.find({
      where: { sender: { user_id: user_id } },
      relations: [
        'receiver',
        'origin_branch',
        'destination_branch',
        'assignment',
      ],
      order: { package_id: 'DESC' },
    });
  }

  async findReceivedByUser(user_id: number): Promise<Package[]> {
    const user = await this.userRepo.findOne({
      where: { user_id: user_id, isActive: true },
    });
    if (!user) throw new NotFoundException('Receptor no encontrado o inactivo');

    return this.packageRepo.find({
      where: { receiver: { user_id: user_id } },
      relations: [
        'sender',
        'origin_branch',
        'destination_branch',
        'assignment',
      ],
      order: { package_id: 'DESC' },
    });
  }

  async findByAssignment(assignment_id: number): Promise<Package[]> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: assignment_id },
    });
    if (!assignment) throw new NotFoundException('Asignación no encontrada');

    return this.packageRepo.find({
      where: { assignment: { assignment_id: assignment_id } },
      relations: ['sender', 'receiver', 'origin_branch', 'destination_branch'],
      order: { package_id: 'DESC' },
    });
  }

  async findUnassigned(): Promise<Package[]> {
    return this.packageRepo.find({
      where: { assignment: IsNull() },
      relations: ['sender', 'receiver', 'origin_branch', 'destination_branch'],
      order: { package_id: 'DESC' },
    });
  }
  async findAll(): Promise<Package[]> {
    return this.packageRepo.find({
      relations: [
        'sender',
        'receiver',
        'origin_branch',
        'destination_branch',
        'assignment',
      ],
      order: { package_id: 'DESC' },
    });
  }

  async updatePackage(id: string, dto: UpdatePackageDto): Promise<Package> {
    const pkg = await this.packageRepo.findOne({
      where: { tracking_number: id },
      relations: ['assignment', 'destination_branch'],
    });
    console.log(pkg?.destination_branch, pkg?.tracking_number, pkg?.assignment);
    if (!pkg) {
      throw new NotFoundException('Paquete no encontrado');
    }

    if (
      dto.destination_id &&
      dto.destination_id !== pkg.destination_branch.branch_id
    ) {
      if (pkg.status === 'delivered') {
        throw new BadRequestException(
          'No se puede cambiar la sucursal: el paquete ya fue entregado',
        );
      }

      const newBranch = await this.branchRepo.findOne({
        where: { branch_id: dto.destination_id, isActive: true },
      });

      if (!newBranch) {
        throw new NotFoundException(
          'Sucursal de destino no encontrada o inactiva',
        );
      }

      //Start the magic

      //1. Actualizar sucursal destino
      console.log('Paso1');
      pkg.destination_branch = newBranch;

      // Buscar journey asociada al assignment del paquete
      if (pkg.assignment) {
        const journey = await this.journeyRepo.findOne({
          where: {
            assignment: { assignment_id: pkg.assignment.assignment_id },
          },
        });
        console.log('Paso2');
        if (journey) {
          // Eliminar rutas no visitadas
          const nonVisitedRoutes = await this.journeyRouteRepo.find({
            where: {
              journey: { journey_id: journey.journey_id },
              visited: false,
            },
          });
          console.log('Paso3');
          for (const route of nonVisitedRoutes) {
            await this.journeyService.removeJourneyRoute(route.id);
          }
          console.log('Paso4');
          // Recalcular rutas
          await this.journeyService.recalculateJourneyRoutes(
            journey.journey_id,
            newBranch.branch_id,
          );
          console.log('Paso5');
        }
      }
    }

    /* 
    if (pkg.status !== 'pending') {
      throw new BadRequestException(
        'Solo se pueden modificar paquetes en estado pendiente',
      );
    }
    */

    if ('assignment_id' in dto) {
      if (dto.assignment_id === null) {
        pkg.assignment = null;
      } else {
        const assignment = await this.assignmentRepo.findOne({
          where: { assignment_id: dto.assignment_id },
        });

        if (!assignment) {
          throw new NotFoundException('Asignación no encontrada');
        }

        /* 
        if (assignment.status !== 'pending') {
          throw new BadRequestException(
            'Solo se pueden asignar paquetes a listas en estado pendiente',
          );
        }
        */

        pkg.assignment = assignment;
      }
    }

    if (dto.weight) pkg.weight = dto.weight;
    if (dto.height) pkg.height = dto.height;
    if (dto.length) pkg.length = dto.length;

    return this.packageRepo.save(pkg);
  }

  async deletePackage(id: number): Promise<{ msg: string }> {
    const pkg = await this.packageRepo.findOne({
      where: { package_id: id },
      relations: ['assignment'],
    });

    if (!pkg) {
      throw new NotFoundException('Paquete no encontrado');
    }

    if (pkg.assignment) {
      const status = pkg.assignment.status;

      if (status !== 'pending') {
        throw new BadRequestException(
          'No se puede eliminar: el paquete está en una asignación en progreso o completada',
        );
      }
    }

    await this.packageRepo.remove(pkg);
    return { msg: 'Package eliminado correctamente (soft delete)' };
  }
}
