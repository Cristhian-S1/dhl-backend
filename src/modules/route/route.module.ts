/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { RouteService } from './route.service';
import { RouteController } from './route.controller';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Branch, Route])],
  controllers: [RouteController],
  providers: [RouteService],
})
export class RouteModule {}
