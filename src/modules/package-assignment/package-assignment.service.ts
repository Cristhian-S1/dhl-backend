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
    const van = await this.deliveryVansRepository.findOne({
      where: { van_id: dto.van_id },
      relations: ['branch'],
    });

    if (!van || !van.isActive || van.isInUse) {
      throw new BadRequestException('La van no está disponible (inactiva o en uso)');
    }

    if (!van.branch || !van.branch.isActive) {
      throw new BadRequestException('La sucursal asociada a la van está inactiva');
    }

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

    const assignment = this.packageListAssignmentRepository.create({
      ...dto,
      assigned_at: dto.assigned_at ?? new Date(),
      status: 'creado',
    });

    const savedAssignment = await this.packageListAssignmentRepository.save(assignment);

    // Marcar van como en uso
    van.isInUse = true;
    await this.deliveryVansRepository.save(van);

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
    const assignments = await this.packageListAssignmentRepository.find({
      relations: ['courier', 'packages', 'van'],
    });

    if (assignments.length === 0) {
      throw new NotFoundException('No se han creado PackageListAssignment.');
    }

    return assignments;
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
    const statusToUse = dto.status || existing.status;

    // No se permite modificar si ya está en 'terminado'
    if (existing.status === 'terminado') {
      throw new BadRequestException("No se puede modificar una PackageListAssignment en estado 'terminado'");
    }

    // Validar si se intenta asignar un nuevo courier
    if (dto.couriers_id && dto.couriers_id !== existing.couriers_id) {
      // Solo permitir si el couriers_id actual es null
      if (existing.couriers_id !== null) {
        throw new BadRequestException('No se puede cambiar el courier una vez asignado');
      }

      const newCourier = await this.userRepository.findOne({
        where: {
          user_id: dto.couriers_id,
          role: 'courier',
          isActive: true,
        },
      });

      if (!newCourier) {
        throw new BadRequestException('El nuevo courier no existe o no está activo');
      }

      // Si el nuevo estado será 'en progreso', validar que no tenga otra asignación activa
      if (dto.status === 'en progreso') {
        const hasAnotherInProgress = await this.packageListAssignmentRepository.findOne({
          where: {
            couriers_id: dto.couriers_id,
            status: 'en progreso',
            assignment_id: Not(id),
          },
        });

        if (hasAnotherInProgress) {
          throw new BadRequestException('El nuevo courier ya tiene otra asignación "en progreso"');
        }
      }
    }

    // Si se actualiza a 'en progreso', verificar que el courier actual no tenga otra en progreso
    if (dto.status === 'en progreso' && existing.couriers_id && dto.couriers_id === undefined // no se está cambiando el courier
    ) {
      const hasAnotherInProgress = await this.packageListAssignmentRepository.findOne({
        where: {
          couriers_id: existing.couriers_id,
          status: 'en progreso',
          assignment_id: Not(id),
        },
      });

      if (hasAnotherInProgress) {
        throw new BadRequestException('El courier actual ya tiene otra asignación "en progreso"');
      }
    }

    // VALIDAR VAN ENTRANTE
    let vanToValidate: DeliveryVans | null;

    if (dto.van_id && dto.van_id !== existing.van_id) {
      vanToValidate = await this.deliveryVansRepository.findOne({
        where: {
          van_id: dto.van_id,
          isActive: true,
          isInUse: false,
        },
        relations: ['branch'],
      });

      if (!vanToValidate) {
        throw new BadRequestException('La van seleccionada no está disponible');
      }
      // VALIDACION DE EXISTENCIA Y DISPONBILIDAD DE VAN
      if (!vanToValidate.branch || !vanToValidate.branch.isActive) {
        throw new BadRequestException('La sucursal asociada a la van está inactiva');
      }
      // VAN ACTUAL
      const currentVan = await this.deliveryVansRepository.findOne({
        where: { van_id: existing.van_id },
      });

      if (!currentVan) {
        throw new BadRequestException('La van actual no existe');
      }
      // VALIDACION DE VAN ENTRANTE (BRANCHES_ID) != VAN ACTUAL (BRANCHES_ID)
      if (vanToValidate.branches_id !== currentVan.branches_id) {
        throw new BadRequestException(
          `No se puede cambiar a una van de otra sucursal. La van actual pertenece a la sucursal ${currentVan.branches_id} y la nueva a ${vanToValidate.branches_id}`,
        );
      }
    } else {
      vanToValidate = await this.deliveryVansRepository.findOne({
        where: { van_id: existing.van_id },
      });

      if (!vanToValidate) {
        throw new BadRequestException('La van asociada no existe');
      }
    }

    // Si cambia la van, actualizar ATRIBUTOS
    if (dto.van_id && dto.van_id !== existing.van_id) {
      const oldVan = await this.deliveryVansRepository.findOne({
        where: { van_id: existing.van_id },
      });

      if (oldVan) {
        oldVan.isInUse = false;
        await this.deliveryVansRepository.save(oldVan);
      }

      vanToValidate.isInUse = true;
      await this.deliveryVansRepository.save(vanToValidate);
    }

    // Si el nuevo estado es 'terminado', liberar la van
    if (statusToUse === 'terminado') {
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

    if (assignment.status !== 'creado') {
      throw new BadRequestException(
        `No se puede eliminar una asignación con estado "${assignment.status}".`,
      );
    }

    // Desvincular paquetes asociados
    // if (assignment.packages?.length > 0) {
    //   await this.packageRepository.update(
    //     { assignment_id: id },
    //     { assignment_id: null },
    //   );
    // }

    // Liberar la van si estaba en uso
    if (assignment.van && assignment.van.isInUse) { //verifica que no sea null/undefined y sea true
      assignment.van.isInUse = false;
      await this.deliveryVansRepository.save(assignment.van);
    }

    await this.packageListAssignmentRepository.remove(assignment);

    return { message: `Asignación con ID ${id} eliminada correctamente.` };
  }
}
