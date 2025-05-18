import { Controller, Get, Post, Body, Param, Patch, Delete } from '@nestjs/common';
import { PackageListAssignmentService } from './package-assignment.service';
import { CreatePackageListAssignmentDto } from './dto/create-packageassignment.dto';
import { UpdatePackageListAssignmentDto } from './dto/update-packageassignment.dto';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';

@Controller('package-assignments')
export class PackageListAssignmentController {
  constructor(private readonly packageListAssignmentService: PackageListAssignmentService) {}

  //admin
  @Post()
  create(@Body() createPackageListAssignmentDto: CreatePackageListAssignmentDto): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.create(createPackageListAssignmentDto);
  }
  //admin 
  @Get()
  findAll(): Promise<PackageListAssignment[]> {
    return this.packageListAssignmentService.findAll();
  }
    //admin , courier

  @Get(':id')
  findOne(@Param('id') id: number): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.findOne(id);
  }
//admin , courier
  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() updatePackageListAssignmentDto: UpdatePackageListAssignmentDto,
  ): Promise<PackageListAssignment> {
    return this.packageListAssignmentService.update(id, updatePackageListAssignmentDto);
  }
//admin
  @Delete(':id')
  remove(@Param('id') id: number): Promise<{ message: string }> {
    return this.packageListAssignmentService.delete(id);
  }

}

