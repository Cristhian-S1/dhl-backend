import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, In, IsNull } from 'typeorm';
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

    // Verificar existencia de la van por (ID,isActive: True,isInUse: false)
    const van = await this.deliveryVansRepository.findOne({
      where: { van_id: dto.van_id },
    });
    if (!van) {
      throw new BadRequestException('La van seleccionada no existe');
    }
    if (!van.isActive || van.isInUse) {
      throw new BadRequestException('La van no está disponible (inactiva o en uso)');
    }

    // Solo permitir una asignación 'en progreso' por courier
    if (dto.status === 'en progreso') {
      const active = await this.packageListAssignmentRepository.findOne({
        where: {
          couriers_id: dto.couriers_id,
          status: 'en progreso',
        },
      });
    if (active) {
      throw new BadRequestException(
        'El courier ya tiene una asignación "en progreso"'
        );
      }
    }
    
    // Validar que los paquetes no estén ya asignados
    if (dto.packages && dto.packages.length > 0) {
      const paquetesAsignados = await this.packageRepository.find({
        where: {
          tracking_number: In(dto.packages),
          assignment_id: Not(IsNull()),
        },
        relations: ['assignment'],
      });

      if (paquetesAsignados.length > 0) {
        throw new BadRequestException('Uno o más paquetes ya están asignados a otra lista');
      }
    }

    // Marcar van como en uso
    van.isInUse = true;
    await this.deliveryVansRepository.save(van);

    // creacion de la lista de asignacion con fecha actual con formato YYYY-MM-DD
    const assignment = this.packageListAssignmentRepository.create({
      ...dto,
      assigned_at: new Date(new Date(dto.assigned_at).toISOString().split('T')[0] + 'T00:00:00Z'), 
    });

    const savedAssignment = await this.packageListAssignmentRepository.save(assignment);

    // Actualizar los paquetes para relacionarlos con la nueva asignación
    if (dto.packages && dto.packages.length > 0) {
      await this.packageRepository.update(
        { tracking_number: In(dto.packages) },
        { assignment_id: savedAssignment.assignment_id },
      );
    }

    return savedAssignment;
  }

  async findAll(): Promise<PackageListAssignment[]> {
    return await this.packageListAssignmentRepository.find({
      relations: ['courier', 'packages', 'van'],
    });
  }

  async findOne(id: number): Promise<PackageListAssignment> {
    const assignment = await this.packageListAssignmentRepository.findOne({
      where: { assignment_id: id },
      relations: ['courier', 'packages', 'van'],
    });

    if (!assignment) {
      throw new NotFoundException(
        `PackageListAssignment with ID ${id} not found`,
      );
    }

    return assignment;
  }

  async update(id: number, dto: UpdatePackageListAssignmentDto): Promise<PackageListAssignment> {
  const existing = await this.findOne(id);

  // Si se está cambiando la van, verificar que exista, esté activa y no esté en uso
  if (dto.van_id && dto.van_id !== existing.van_id) {
    const van = await this.deliveryVansRepository.findOne({
      where: {
        van_id: dto.van_id,
        isActive: true,
        isInUse: false,
      },
    });

    if (!van) {
      throw new BadRequestException('La van seleccionada no está disponible (inactiva o en uso)');
    }
  }

  // Validar que el courier exista y esté activo (si cambia)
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

  // Si se quiere cambiar a "en progreso", validar que no haya otra en progreso para el mismo courier
  if (dto.status === 'en progreso' && existing.status !== 'en progreso') {
    const otherActive = await this.packageListAssignmentRepository.findOne({
      where: {
        couriers_id: existing.couriers_id,
        status: 'en progreso',
        assignment_id: Not(id),
      },
    });

    if (otherActive) {
      throw new BadRequestException(
        'El courier ya tiene otra asignación en progreso',
      );
    }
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

    // Regla 1: no permitir eliminar si está en progreso
    if (assignment.status === 'en progreso') {
      throw new BadRequestException(
        'No se puede eliminar una asignación que está en progreso.',
      );
    }

    // Si está en estado "creado", desvincular los paquetes antes de eliminar
    if (assignment.status === 'creado' && assignment.packages.length > 0) {
      await this.packageRepository.update(
        { assignment_id: id },
        { assignment_id: null },
      );
    }

    // Finalmente, eliminar la asignación
    await this.packageListAssignmentRepository.remove(assignment);
  }
}