import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePackageDto } from './dto/create-package.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Package } from 'src/database/entities/package.entity';
import { IsNull, Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';
import { Branch } from 'src/database/entities/branch.entity';

@Injectable()
export class PackageService {
  constructor(
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(PackageListAssignment)
    private assignmentRepo: Repository<PackageListAssignment>,
    @InjectRepository(Branch)
    private branchRepo: Repository<Branch>,
  ) {}

  async create(dto: CreatePackageDto): Promise<Package> {
    const receiver = await this.userRepo.findOne({
      where: { email: dto.receiveuser_email },
    });

    if (!receiver) {
      throw new BadRequestException('El usuario receptor no existe.');
    }

    if (dto.sender_id === receiver.user_id) {
      throw new BadRequestException(
        'El remitente y el receptor no pueden ser el mismo usuario.',
      );
    }

    if (receiver.role !== 'client') {
      throw new BadRequestException(
        'Solo los usuarios con rol CLIENT pueden recibir paquetes.',
      );
    }

    const originBranch = await this.branchRepo.findOne({
      where: { branches_id: dto.startsbranches_id },
    });

    if (!originBranch || !originBranch.isActive) {
      throw new BadRequestException(
        'La sucursal de origen no existe o está inactiva.',
      );
    }

    const destinationBranch = await this.branchRepo.findOne({
      where: { branches_id: dto.endbranches_id },
    });

    if (!destinationBranch || !destinationBranch.isActive) {
      throw new BadRequestException(
        'La sucursal de destino no existe o está inactiva.',
      );
    }

    // Validar asignación si se proporciona assignment_id en el DTO
    if (dto.assignment_id) {
      const assignment = await this.assignmentRepo.findOne({
        where: { assignment_id: dto.assignment_id },
      });

      if (!assignment) {
        throw new BadRequestException('La asignación indicada no existe.');
      }

      if (assignment.status !== 'creado') {
        throw new BadRequestException(
          'La asignación no está disponible para asignar paquetes.',
        );
      }
    }

    const pkg = this.packageRepo.create({
      ...dto,
      receiveuser_id: receiver.user_id,
    });

    try {
      return await this.packageRepo.save(pkg);
    } catch (err) {
      console.error(err);
      throw new BadRequestException('Error al crear el paquete.');
    }
  }

  async getUserPackageHistory(userId: number): Promise<Package[]> {
    return this.packageRepo.find({
      where: [{ sender_id: userId }, { receiveuser_id: userId }],
      relations: ['sender', 'receiver', 'destinationBranch', 'originBranch'],
    });
  }

  async findByAssignmentId(assignmentId: number): Promise<Package[]> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException(`Assignment with ID ${assignmentId} not found`);
    }

    return this.packageRepo.find({
      where: { assignment_id: assignmentId },
    });
  }

  async findUnassignedPackages(): Promise<Package[]> {
    return this.packageRepo.find({
      where: { assignment_id: IsNull() },
    });
  }

  async updateAssignment(
    trackingNumber: string,
    assignmentId: number | null,
  ): Promise<Package> {
    const pkg = await this.packageRepo.findOne({
      where: { tracking_number: trackingNumber },
    });

    if (!pkg) {
      throw new NotFoundException(
        `Package with tracking number ${trackingNumber} not found`,
      );
    }

    if (assignmentId !== null) {
      const assignment = await this.assignmentRepo.findOne({
        where: { assignment_id: assignmentId },
        relations: ['van'],
      });

      if (!assignment) {
        throw new BadRequestException(
          `Assignment with ID ${assignmentId} not found`,
        );
      }

      if (assignment.status !== 'creado') {
        throw new BadRequestException(
          'La PackageListAssignment está en progreso o finalizada y no puede recibir más paquetes.',
        );
      }

      if (!assignment.van) {
        throw new BadRequestException(
          'La asignación no tiene una van asociada.',
        );
      }

      if (pkg.startsbranches_id !== assignment.van.branches_id) {
        throw new BadRequestException(
          `La sucursal de origen del paquete (${pkg.startsbranches_id}) no coincide con la sucursal de la van (${assignment.van.branches_id}).`,
        );
      }

      // Obtener paquetes ya asignados
      const paquetesAsignados = await this.packageRepo.find({
        where: { assignment_id: assignmentId },
      });

      // Conversiones a gramos y cm
      const capacidadPesoGramos = assignment.van.capacity_kg * 1000; // kg a gramos
      const capacidadVolumenCm3 = assignment.van.volume_capacity_m3 * 1000000; // m a cm

      let pesoTotal = 0;
      let volumenTotal = 0;

      for (const p of paquetesAsignados) {
        pesoTotal += p.weight; // ya en gramos
        volumenTotal += p.height * p.width * p.length; // en cm
      }

      // Incluir el nuevo paquete
      pesoTotal += pkg.weight;
      volumenTotal += pkg.height * pkg.width * pkg.length;

      if (pesoTotal > capacidadPesoGramos) {
        throw new BadRequestException(
          `La van excede su capacidad máxima de peso (${capacidadPesoGramos} gramos). Peso actual con este paquete: ${pesoTotal} gramos.`,
        );
      }

      if (volumenTotal > capacidadVolumenCm3) {
        throw new BadRequestException(
          `La van excede su capacidad máxima de volumen (${capacidadVolumenCm3} cm³). Volumen actual con este paquete: ${volumenTotal} cm³.`,
        );
      }
    }

    pkg.assignment_id = assignmentId;

    try {
      return await this.packageRepo.save(pkg);
    } catch (error) {
      console.error(error);
      throw new BadRequestException(
        'Error al actualizar la asignación del paquete.',
      );
    }
  }

}