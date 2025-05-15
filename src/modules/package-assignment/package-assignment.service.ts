import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, In } from 'typeorm';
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
    // Validar VAN
    const van = await this.deliveryVansRepository.findOne({
      where: { van_id: dto.van_id },
    });
    if (!van || !van.isActive || van.isInUse) {
      throw new BadRequestException('La van no está disponible (inactiva o en uso)');
    }

    // Validar COURIER
    const courier = await this.userRepository.findOne({
      where: {
        user_id: dto.couriers_id,
        role: 'courier',
        isActive: true,
      },
    });
    if (!courier) {
      throw new BadRequestException('El courier no existe o no está activo');
    }

    // Validar asignación activa por courier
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
    }

    // Validar existencia y disponibilidad de paquetes
    if (dto.packages?.length > 0) {
      const paquetes = await this.packageRepository.find({
        where: { tracking_number: In(dto.packages) },
      });

      if (paquetes.length !== dto.packages.length) {
        throw new BadRequestException('Uno o más paquetes no existen');
      }

      const yaAsignados = paquetes.filter(p => p.assignment_id !== null);
      if (yaAsignados.length > 0) {
        throw new BadRequestException('Uno o más paquetes ya están asignados');
      }
    }

    // Marcar VAN como en uso
    van.isInUse = true;
    await this.deliveryVansRepository.save(van);

    // Crear asignación
    const assignment = this.packageListAssignmentRepository.create({
      ...dto,
      assigned_at: new Date(new Date(dto.assigned_at).toISOString().split('T')[0] + 'T00:00:00Z'),
    });

    const savedAssignment = await this.packageListAssignmentRepository.save(assignment);

    // Asociar paquetes
    if (dto.packages?.length > 0) {
      await this.packageRepository.update(
        { tracking_number: In(dto.packages) },
        { assignment_id: savedAssignment.assignment_id },
      );
    }

    return savedAssignment;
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

    if (dto.van_id && dto.van_id !== existing.van_id) {
      const van = await this.deliveryVansRepository.findOne({
        where: {
          van_id: dto.van_id,
          isActive: true,
          isInUse: false,
        },
      });
      if (!van) {
        throw new BadRequestException('La van seleccionada no está disponible');
      }
    }

    if (dto.couriers_id && dto.couriers_id !== existing.couriers_id) {
      const courier = await this.userRepository.findOne({
        where: {
          user_id: dto.couriers_id,
          role: 'courier',
          isActive: true,
        },
      });
      if (!courier) {
        throw new BadRequestException('El courier seleccionado no existe o no está activo');
      }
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

    // manejo de paquetes
    if (dto.packages) {
      if (dto.packages.length === 0) {
        throw new BadRequestException('Debe proporcionar al menos un paquete para asignar o desasociar');
      }

      // Desasociar paquetes antiguos
      await this.packageRepository.update(
        { assignment_id: existing.assignment_id },
        { assignment_id: null },
      );

      // Validar existencia y disponibilidad de nuevos paquetes
      const paquetes = await this.packageRepository.find({
        where: { tracking_number: In(dto.packages) },
      });

      if (paquetes.length !== dto.packages.length) {
        throw new BadRequestException('Uno o más paquetes no existen');
      }

      const yaAsignados = paquetes.filter(p => p.assignment_id && p.assignment_id !== existing.assignment_id);
      if (yaAsignados.length > 0) {
        throw new BadRequestException('Uno o más paquetes ya están asignados a otra asignación');
      }

      // Asociar nuevos paquetes
      await this.packageRepository.update(
        { tracking_number: In(dto.packages) },
        { assignment_id: existing.assignment_id },
      );
    }


    Object.assign(existing, dto);
    return this.packageListAssignmentRepository.save(existing);
  }


  async delete(id: number): Promise<void> {
    const assignment = await this.packageListAssignmentRepository.findOne({
      where: { assignment_id: id },
      relations: ['packages'],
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

    await this.packageListAssignmentRepository.remove(assignment);
  }
}
