import { Module } from '@nestjs/common';
import { PackageAssignmentService } from './package-assignment.service';
import { PackageAssignmentController } from './package-assignment.controller';

@Module({
  controllers: [PackageAssignmentController],
  providers: [PackageAssignmentService],
})
export class PackageAssignmentModule {}
