import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';
import { CreatePackageListAssignmentDto } from './dto/create-packageassignment.dto';
import { UpdatePackageListAssignmentDto } from './dto/update-packageassignment.dto';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';
import { Package } from 'src/database/entities/package.entity';
import { User } from 'src/database/entities/user.entity';

@Injectable()
export class PackageListAssignmentService {
  constructor(
    @InjectRepository(PackageListAssignment)
    private packageListAssignmentRepository: Repository<PackageListAssignment>,

    @InjectRepository(DeliveryVans)
    private deliveryVansRepository: Repository<DeliveryVans>,

    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(Package)
    private packageRepository: Repository<Package>,
  ) {}

  async create(dto: CreatePackageListAssignmentDto): Promise<PackageListAssignment> {
    if (dto.status !== 'creado' && dto.status !== 'en progreso') {
      throw new BadRequestException('Solo se permiten estados "creado" o "en progreso"');
    }

    const van = await this.deliveryVansRepository.findOne({
      where: { van_id: dto.van_id },
    });
    if (!van || !van.isActive || van.isInUse) {
      throw new BadRequestException('La van no está disponible (inactiva o en uso)');
    }

    const courier = await this.userRepository.findOne({
      where: {
        user_id: dto.couriers_id,
        role: 'courier',
        isActive: true,  // Solo se puede asignar courier disponible
      },
    });
    if (!courier) {
      throw new BadRequestException('El courier no existe o no está activo');
    }

    // Actualizar isActive del courier según estado
    if (dto.status === 'en progreso') {
      const active = await this.packageListAssignmentRepository.findOne({
        where: {
          couriers_id: dto.couriers_id,
          status: 'en progreso',
        },
      });
      if (active) {
        throw new BadRequestException('El courier ya tiene una asignación en progreso');
      }
      courier.isActive = false; // Courier ocupado
    } else {
      courier.isActive = true;  // Courier disponible
    }

    await this.userRepository.save(courier);

    if (dto.status === 'en progreso') {
      van.isInUse = true;
      await this.deliveryVansRepository.save(van);
    }


    const assignment = this.packageListAssignmentRepository.create({
      ...dto,
      assigned_at: new Date(),
    });

    const savedAssignment = await this.packageListAssignmentRepository.save(assignment);

    const assignmentWithRelations = await this.packageListAssignmentRepository.findOne({
      where: { assignment_id: savedAssignment.assignment_id },
      relations: ['packages', 'courier', 'van'],
    });

    if (!assignmentWithRelations) {
      throw new NotFoundException('La asignación creada no pudo ser encontrada');
    }

    return assignmentWithRelations;

  }

  async findAll(): Promise<PackageListAssignment[]> {
    return this.packageListAssignmentRepository.find({
      relations: ['courier', 'packages', 'van'],
    });
  }

  async findOne(id: number): Promise<PackageListAssignment> {
    const assignment = await this.packageListAssignmentRepository.findOne({
      where: { assignment_id: id },
      relations: ['courier', 'packages', 'van'],
    });

    if (!assignment) {
      throw new NotFoundException(`PackageListAssignment con ID ${id} no encontrada`);
    }

    return assignment;
  }

  async update(id: number, dto: UpdatePackageListAssignmentDto): Promise<PackageListAssignment> {
    const existing = await this.findOne(id);

    let newCourier: User | null = null;
    let oldCourier: User | null = null;

    if (dto.couriers_id && dto.couriers_id !== existing.couriers_id) {
      newCourier = await this.userRepository.findOne({
        where: {
          user_id: dto.couriers_id,
          role: 'courier',
          isActive: true,
        },
      });
      if (!newCourier) {
        throw new BadRequestException('El nuevo courier no existe o no está activo');
      }

      oldCourier = await this.userRepository.findOne({
        where: { user_id: existing.couriers_id },
      });
    }

    if (dto.status === 'en progreso' && existing.status !== 'en progreso') {
      const otherActive = await this.packageListAssignmentRepository.findOne({
        where: {
          couriers_id: dto.couriers_id || existing.couriers_id,
          status: 'en progreso',
          assignment_id: Not(id),
        },
      });
      if (otherActive) {
        throw new BadRequestException('El courier ya tiene otra asignación en progreso');
      }
    }

    if (dto.van_id && dto.van_id !== existing.van_id) {
      const newVan = await this.deliveryVansRepository.findOne({
        where: {
          van_id: dto.van_id,
          isActive: true,
          isInUse: false,
        },
      });
      if (!newVan) {
        throw new BadRequestException('La van seleccionada no está disponible');
      }

      const oldVan = await this.deliveryVansRepository.findOne({
        where: { van_id: existing.van_id },
      });
      if (oldVan) {
        oldVan.isInUse = false;
        await this.deliveryVansRepository.save(oldVan);
      }

      newVan.isInUse = true;
      await this.deliveryVansRepository.save(newVan);
    }

    const statusToUse = dto.status || existing.status;
    const courierToUseId = dto.couriers_id || existing.couriers_id;

    // Actualizar isActive del nuevo courier (si cambia)
    if (newCourier) {
      newCourier.isActive = statusToUse !== 'en progreso'; // Disponible si NO está en progreso
      await this.userRepository.save(newCourier);
    }

    // Restaurar isActive del courier anterior si cambió
    if (oldCourier && (dto.couriers_id && dto.couriers_id !== existing.couriers_id)) {
      oldCourier.isActive = true; // Courier queda disponible
      await this.userRepository.save(oldCourier);
    }

    // Si no hubo cambio de courier, actualizar isActive del courier actual
    if (!newCourier) {
      const courierToUpdate = await this.userRepository.findOne({
        where: { user_id: courierToUseId },
      });
      if (courierToUpdate) {
        courierToUpdate.isActive = statusToUse !== 'en progreso';
        await this.userRepository.save(courierToUpdate);
      }
    }

    // Si el estado es terminado, liberar courier y van
    if (statusToUse === 'terminado') {
      const courier = await this.userRepository.findOne({
        where: { user_id: courierToUseId },
      });
      if (courier) {
        courier.isActive = true;
        await this.userRepository.save(courier);
      }

      const van = await this.deliveryVansRepository.findOne({
        where: { van_id: dto.van_id || existing.van_id },
      });
      if (van) {
        van.isInUse = false;
        await this.deliveryVansRepository.save(van);
      }
    }

    Object.assign(existing, dto);
    return this.packageListAssignmentRepository.save(existing);
  }

  async delete(id: number): Promise<{ message: string }> {
    const assignment = await this.packageListAssignmentRepository.findOne({
    where: { assignment_id: id },
    relations: ['packages', 'van', 'courier'],
    });

    if (!assignment) {
      throw new NotFoundException(`Asignación con ID ${id} no encontrada.`);
    }

    if (assignment.status === 'en progreso') {
      throw new BadRequestException(
        'No se puede eliminar una asignación que está en progreso.',
      );
    }

    if (assignment.status === 'creado' && assignment.packages.length > 0) {
      await this.packageRepository.update(
        { assignment_id: id },
        { assignment_id: null },
      );
    }

    if (assignment.van && assignment.van.isInUse) {
      assignment.van.isInUse = false;
      await this.deliveryVansRepository.save(assignment.van);
    }

    if (assignment.courier) {
      const otherAssignments = await this.packageListAssignmentRepository.find({
        where: {
          couriers_id: assignment.courier.user_id,
          assignment_id: Not(id),
          status: 'en progreso',
        },
      });

      if (otherAssignments.length === 0) {
        assignment.courier.isActive = true;
        await this.userRepository.save(assignment.courier);
      }
    }

    await this.packageListAssignmentRepository.remove(assignment);

    return { message: `Asignación con ID ${id} eliminada correctamente.` };
  }

}
