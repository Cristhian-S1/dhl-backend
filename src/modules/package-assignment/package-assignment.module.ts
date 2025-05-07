import { Module } from '@nestjs/common';
import { PackageListAssignmentService } from './package-assignment.service';
import { PackageListAssignmentController } from './package-assignment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PackageListAssignment])],
  controllers: [PackageListAssignmentController],
  providers: [PackageListAssignmentService],
})
export class PackageAssignmentModule {}
