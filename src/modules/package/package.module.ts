import { Module } from '@nestjs/common';
import { PackageService } from './package.service';
import { PackageController } from './package.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Package } from 'src/database/entities/package.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { Branch } from 'src/database/entities/branch.entity';
import { JourneyModule } from '../journey/journey.module';
import { ListAssignmentModule } from '../list-assignment/list-assignment.module';
import { JourneyRoute } from 'src/database/entities/journey-route.entity';
import { Journey } from 'src/database/entities/journey.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Package,
      ListAssignment,
      Branch,
      Journey,
      JourneyRoute,
    ]),
    JourneyModule,
    ListAssignmentModule,
  ],
  controllers: [PackageController],
  providers: [PackageService],
})
export class PackageModule {}
