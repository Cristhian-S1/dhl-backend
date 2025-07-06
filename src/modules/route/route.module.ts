import { Module } from '@nestjs/common';
import { RouteService } from './route.service';
import { RouteController } from './route.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Route } from 'src/database/entities/route.entity';
import { Branch } from 'src/database/entities/branch.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Route, Branch])],
  controllers: [RouteController],
  providers: [RouteService],
})
export class RouteModule {}
