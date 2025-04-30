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
    console.log(dto);
  
    // Validar que el remitente y receptor no sean iguales
    if (dto.sender_id === dto.receiveuser_id) {
      throw new BadRequestException('El remitente y el receptor no pueden ser el mismo usuario.');
    }
  
    // Validar que el receptor exista y sea cliente
    const receiver = await this.userRepo.findOne({
      where: { user_id: dto.receiveuser_id },
    });
  
    if (!receiver) {
      throw new BadRequestException('El usuario receptor no existe.');
    }
  
    if (receiver.role !== 'client') {
      throw new BadRequestException('Solo los usuarios con rol CLIENT pueden recibir paquetes.');
    }
  
    // Validar que la sucursal de origen exista
    const originBranch = await this.branchRepo.findOne({
      where: { branches_id: dto.startsbranches_id },
    });
  
    if (!originBranch) {
      throw new BadRequestException('La sucursal de origen no existe.');
    }
  
    // Validar que la sucursal de destino exista
    const destinationBranch = await this.branchRepo.findOne({
      where: { branches_id: dto.endbranches_id },
    });
  
    if (!destinationBranch) {
      throw new BadRequestException('La sucursal de destino no existe.');
    }

    const pkg = this.packageRepo.create(dto);
  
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
      relations: ['sender', 'receiver', 'destinationBranch', 'originBranch'], // si quieres otras relaciones
    });
  }

  async findByAssignmentId(assignmentId: number): Promise<Package[]> {
    const assignment = await this.assignmentRepo.findOne({
      where: { assignment_id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException(
        `Assignment with ID ${assignmentId} not found`,
      );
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
    // 1. Buscar el paquete por tracking number
    const pkg = await this.packageRepo.findOne({
      where: { tracking_number: trackingNumber },
    });

    if (!pkg) {
      throw new NotFoundException(
        `Package with tracking number ${trackingNumber} not found`,
      );
    }

    // 2. Si assignmentId viene, validar que exista
    if (assignmentId !== null) {
      const assignment = await this.assignmentRepo.findOne({
        where: { assignment_id: assignmentId },
      });

      if (!assignment) {
        throw new BadRequestException(
          `Assignment with ID ${assignmentId} not found`,
        );
      }
    }

    // 3. Actualizar y guardar
    console.log(assignmentId);
    
    pkg.assignment_id = assignmentId;

    try {
      return await this.packageRepo.save(pkg);
    } catch (error) {
      console.error(error);
      throw new BadRequestException('Error updating assignment.');
    }
  }
}
