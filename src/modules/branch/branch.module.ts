import { Module } from '@nestjs/common';
import { BranchService } from './branch.service';
import { BranchController } from './branch.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { ListAssignmentModule } from '../list-assignment/list-assignment.module';
import { JourneyModule } from '../journey/journey.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Branch, Route, ListAssignment]),
    ListAssignmentModule,
    JourneyModule,
  ],
  controllers: [BranchController],
  providers: [BranchService],
})
export class BranchModule {}
