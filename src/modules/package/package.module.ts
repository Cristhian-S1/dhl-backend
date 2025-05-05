/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { PackageService } from './package.service';
import { PackageController } from './package.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Package } from 'src/database/entities/package.entity';
import { User } from 'src/database/entities/user.entity';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';
import { Branch } from 'src/database/entities/branch.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Package, User, PackageListAssignment, Branch]),
  ],
  controllers: [PackageController],
  providers: [PackageService],
})
export class PackageModule {}
