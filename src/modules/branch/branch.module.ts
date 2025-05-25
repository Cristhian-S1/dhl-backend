import { Module } from '@nestjs/common';
import { BranchService } from './branch.service';
import { BranchController } from './branch.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, Route, DeliveryVans])],
  controllers: [BranchController],
  providers: [BranchService],
})
export class BranchModule {}
