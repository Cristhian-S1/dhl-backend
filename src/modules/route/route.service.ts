import {
  Body,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { newRouteRequest } from './dto/create-route.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Route } from 'src/database/entities/route.entity';
import { Repository } from 'typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { UpdateRoute } from './dto/updateRoute.dto';
@Injectable()
export class RouteService {
  constructor(
    @InjectRepository(Branch)
    private BranchRepo: Repository<Branch>,
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
  ) {}

  async createRoute(newRouteDto: newRouteRequest): Promise<string> {
    const startBranch = await this.BranchRepo.findOne({
      where: { branches_id: newRouteDto.startBranch },
    });

    if (!startBranch) {
      throw new HttpException(
        'the start branch does not exist',
        HttpStatus.BAD_REQUEST,
      );
    }
    const endBranch = await this.BranchRepo.findOne({
      where: { branches_id: newRouteDto.endBranch },
    });

    if (!endBranch) {
      throw new HttpException(
        'the end branch does not exist',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (newRouteDto.startBranch === newRouteDto.endBranch) {
      throw new HttpException(
        'the start and end branch must be different',
        HttpStatus.BAD_REQUEST,
      );
    }
    const newRoute = this.routeRepo.create({
      distance: newRouteDto.distance,
      estimated_time: newRouteDto.estimated_time,
      traffic_pattern: newRouteDto.traffic_pattern,
      weather_condition: newRouteDto.weather_condition,
      startBranch: startBranch,
      endBranch: endBranch,
    });
    await this.routeRepo.save(newRoute);
    return 'route succesfully create';
  }

  async findOne(id) {
    const selected = await this.routeRepo.findOne({
      where: { routes_id: id },
    });

    if (!selected) {
      throw new HttpException(
        'the selected route does not exists',
        HttpStatus.BAD_REQUEST,
      );
    }
    return selected;
  }
  async findAll(): Promise<Route[]> {
    return await this.routeRepo.find({
      relations: ['startBranch', 'endBranch'],
    });
  }

  async updatePartialRoute(id, UpdateRoute) {
    const route = await this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
    if (!route) {
      throw new HttpException(
        'the route does not exists',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (UpdateRoute.startBranch) {
      const newStartBranch = await this.BranchRepo.findOne({
        where: { branches_id: UpdateRoute.startBranch },
      });
      if (!newStartBranch) {
        throw new NotFoundException("does not exist branch's id ");
      }
      route.startBranch = newStartBranch;
    }

    if (UpdateRoute.endBranch) {
      const newEndBranch = await this.BranchRepo.findOne({
        where: { branches_id: UpdateRoute.endBranch },
      });
      if (!newEndBranch) {
        throw new NotFoundException("does not exist branch's id ");
      }
      route.endBranch = newEndBranch;
    }

    if (UpdateRoute.distance) {
      route.distance = UpdateRoute.distance;
    }

    if (UpdateRoute.traffic_pattern) {
      route.traffic_pattern = UpdateRoute.traffic_pattern;
    }

    if (UpdateRoute.weather_condition) {
      route.weather_condition = UpdateRoute.weather_condition;
    }

    if (UpdateRoute.status) {
      route.status = UpdateRoute.status;
    }

    if (UpdateRoute.estimated_time) {
      route.estimated_time = UpdateRoute.estimated_time;
    }

    await this.routeRepo.save(route);
    return this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
  }

  async deleteRoute(id) {
    const findRoute = await this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
    if (!findRoute) {
      throw new HttpException(
        'the route does not exists',
        HttpStatus.NOT_FOUND,
      );
    }
    await this.routeRepo.delete(id);

    return new HttpException(
      'the route was deleted succesfully',
      HttpStatus.ACCEPTED,
    );
  }
}
