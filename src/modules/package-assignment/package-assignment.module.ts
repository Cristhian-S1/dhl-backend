import { Module } from '@nestjs/common';
import { PackageListAssignmentService } from './package-assignment.service';
import { PackageListAssignmentController } from './package-assignment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';
import { Package } from 'src/database/entities/package.entity';
@Module({
  imports: [TypeOrmModule.forFeature([PackageListAssignment, DeliveryVans,Package])],
  controllers: [PackageListAssignmentController],
  providers: [PackageListAssignmentService],
})
export class PackageAssignmentModule {}
