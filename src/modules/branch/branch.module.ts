/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { BranchService } from './branch.service';
import { BranchController } from './branch.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, Route])],
  controllers: [BranchController],
  providers: [BranchService],
})
export class BranchModule {}
