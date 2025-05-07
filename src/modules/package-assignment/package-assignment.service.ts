import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';
import { CreatePackageListAssignmentDto } from './dto/create-packageassignment.dto';
import { UpdatePackageListAssignmentDto } from './dto/update-packageassignment.dto';

@Injectable()
export class PackageListAssignmentService {
  constructor(
    @InjectRepository(PackageListAssignment)
    private packageListAssignmentRepository: Repository<PackageListAssignment>,
  ) {}

  async create(createPackageListAssignmentDto: CreatePackageListAssignmentDto): Promise<PackageListAssignment> {
    const assignment = this.packageListAssignmentRepository.create(createPackageListAssignmentDto);
    return await this.packageListAssignmentRepository.save(assignment);
  }

  async findAll(): Promise<PackageListAssignment[]> {
    return await this.packageListAssignmentRepository.find({ relations: ['courier', 'packages', 'van'] });
  }

  async findOne(id: number): Promise<PackageListAssignment> {
    const assignment = await this.packageListAssignmentRepository.findOne({
      where: { assignment_id: id },
      relations: ['courier', 'packages', 'van'],
    });

    if (!assignment) {
      throw new NotFoundException(`PackageListAssignment with ID ${id} not found`);
    }

    return assignment;
  }

  async update(id: number, updatePackageListAssignmentDto: UpdatePackageListAssignmentDto): Promise<PackageListAssignment> {
    const assignment = await this.findOne(id);
    Object.assign(assignment, updatePackageListAssignmentDto);
    return await this.packageListAssignmentRepository.save(assignment);
  }

  async remove(id: number): Promise<void> {
    const assignment = await this.findOne(id);
    if (assignment.status !== 'terminado') {
      throw new BadRequestException('Cannot delete assignments that are not completed');
    }
    await this.packageListAssignmentRepository.remove(assignment);
  }
}


/*
create()
findAll()
findOne(id)
update(id,dto)
remove(id)  
*/