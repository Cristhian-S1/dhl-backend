import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Route } from 'src/database/entities/route.entity';
import { RouteOptimizerService } from './route-optimizer.service';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Route, ListAssignment])],
  providers: [RouteOptimizerService],
  exports: [RouteOptimizerService],
})
export class OptimizerModule {}
