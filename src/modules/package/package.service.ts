import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePackageDto } from './dto/create-package.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Package } from 'src/database/entities/package.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PackageService {
  constructor(
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,
  ) {}

  async create(dto: CreatePackageDto): Promise<Package> {
    const pkg = this.packageRepo.create(dto);
    try {
      return await this.packageRepo.save(pkg);
    } catch {
      throw new BadRequestException('Error al crear el paquete.');
    }
  }

  async getUserPackageHistory(userId: number): Promise<Package[]> {
    return this.packageRepo.find({
      where: [{ sender_id: userId }, { receiveuser_id: userId }],
    });
  }

  async findByAssignmentId(assignmentId: number): Promise<Package[]> {
    return this.packageRepo.find({
      where: { assignment_id: assignmentId },
    });
  }

  async updateAssignment(
    packageId: number,
    assignmentId: number | null,
  ): Promise<Package> {
    const pkg = await this.packageRepo.findOne({
      where: { package_id: packageId },
    });

    if (!pkg) {
      throw new NotFoundException(`Package with ID ${packageId} not found`);
    }

    pkg.assignment_id = assignmentId;

    return this.packageRepo.save(pkg);
  }
}
