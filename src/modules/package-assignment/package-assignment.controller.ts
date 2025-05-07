import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { PackageListAssignmentService } from './package-assignment.service';
import { CreatePackageListAssignmentDto } from './dto/create-packageassignment.dto';
import { UpdatePackageListAssignmentDto } from './dto/update-packageassignment.dto';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';

@Controller('package-assignments')
export class PackageListAssignmentController {
  constructor(private readonly packageListAssignmentService: PackageListAssignmentService) {}

  @Post()
  create(@Body() createPackageListAssignmentDto: CreatePackageListAssignmentDto): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.create(createPackageListAssignmentDto);
  }

  @Get()
  findAll(): Promise<PackageListAssignment[]> {
    return this.packageListAssignmentService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() updatePackageListAssignmentDto: UpdatePackageListAssignmentDto,
  ): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.update(id, updatePackageListAssignmentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.packageListAssignmentService.remove(id);
  }
}

/*  
POST /PACKAGE-ASSIGNMENT 
GET ALL
GET ID 
PATCH ID
DELETE ID
*/