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
    //encontrar la ruta de inicio y de fin
    const startBranch = await this.BranchRepo.findOne({
      where: { branches_id: newRouteDto.startBranch },
    });

    const endBranch = await this.BranchRepo.findOne({
      where: { branches_id: newRouteDto.endBranch },
    });
    if (!startBranch) {
      throw new HttpException(
        'La ruta inicial no existe',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!endBranch) {
      throw new HttpException(
        'La ruta final no existe',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (newRouteDto.startBranch === newRouteDto.endBranch) {
      throw new HttpException(
        'las rutas deben ser diferentes',
        HttpStatus.BAD_REQUEST,
      );
    }
    const existingStartRoute = await this.routeRepo.findOne({
      where: [
        {
          startBranch: {
            branches_id: newRouteDto.startBranch,
          },
        },
        {
          endBranch: {
            branches_id: newRouteDto.endBranch,
          },
        },
      ],
      relations: ['startBranch'],
    });

    const existingEndRoute = await this.routeRepo.findOne({
      where: [
        {
          endBranch: {
            branches_id: newRouteDto.startBranch,
          },
        },
        {
          startBranch: {
            branches_id: newRouteDto.endBranch,
          },
        },
      ],
      relations: ['endBranch'],
    });

    if (existingStartRoute || existingEndRoute) {
      throw new HttpException(
        'Ya existe una ruta que involucra estas sucursal',
        HttpStatus.BAD_REQUEST,
      );
    }

    const newRoute = this.routeRepo.create({
      distance: newRouteDto.distance,
      estimated_time: newRouteDto.estimated_time,
      traffic_pattern: newRouteDto.traffic_pattern,
      weather_condition: newRouteDto.weather_condition,
      status: newRouteDto.status,
      startBranch: startBranch,
      endBranch: endBranch,
    });
    await this.routeRepo.save(newRoute);
    return 'route succesfully create';
  }

  async findOne(id: number) {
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

  async updatePartialRoute(id: number, updateRoute: UpdateRoute) {
    const route = await this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
  
    if (!route) {
      throw new HttpException('La ruta no existe', HttpStatus.BAD_REQUEST);
    }
  
    // Si se proporcionan ambos, validamos que sean diferentes
    if (
      updateRoute.startBranch !== undefined &&
      updateRoute.endBranch !== undefined &&
      updateRoute.startBranch === updateRoute.endBranch
    ) {
      throw new HttpException(
        'La sucursal de inicio y fin deben ser diferentes',
        HttpStatus.BAD_REQUEST,
      );
    }
  
    // Validar conflicto con otra ruta solo si se entregan ambos
    if (
      updateRoute.startBranch !== undefined &&
      updateRoute.endBranch !== undefined
    ) {
      const conflictingRoute = await this.routeRepo
        .createQueryBuilder('route')
        .leftJoinAndSelect('route.startBranch', 'startBranch')
        .leftJoinAndSelect('route.endBranch', 'endBranch')
        .where(
          '(startBranch.branches_id = :start AND endBranch.branches_id = :end) OR (startBranch.branches_id = :end AND endBranch.branches_id = :start)',
          {
            start: updateRoute.startBranch,
            end: updateRoute.endBranch,
          },
        )
        .andWhere('route.routes_id != :id', { id })
        .getOne();
  
      if (conflictingRoute) {
        throw new HttpException(
          'Ya existe una ruta entre esas dos sucursales',
          HttpStatus.BAD_REQUEST,
        );
      }
    }
  
    // Actualizar startBranch si viene
    if (updateRoute.startBranch !== undefined) {
      const newStartBranch = await this.BranchRepo.findOne({
        where: { branches_id: updateRoute.startBranch },
      });
      if (!newStartBranch) {
        throw new NotFoundException('Sucursal de inicio no encontrada');
      }
      route.startBranch = newStartBranch;
    }
  
    // Actualizar endBranch si viene
    if (updateRoute.endBranch !== undefined) {
      const newEndBranch = await this.BranchRepo.findOne({
        where: { branches_id: updateRoute.endBranch },
      });
      if (!newEndBranch) {
        throw new NotFoundException('Sucursal de destino no encontrada');
      }
      route.endBranch = newEndBranch;
    }
  
    // Actualizar campos primitivos solo si vienen
    if (updateRoute.distance !== undefined) route.distance = updateRoute.distance;
    if (updateRoute.traffic_pattern !== undefined) route.traffic_pattern = updateRoute.traffic_pattern;
    if (updateRoute.weather_condition !== undefined) route.weather_condition = updateRoute.weather_condition;
    if (updateRoute.status !== undefined) route.status = updateRoute.status;
    if (updateRoute.estimated_time !== undefined) route.estimated_time = updateRoute.estimated_time;
  
    await this.routeRepo.save(route);
  
    return this.routeRepo.findOne({
      where: { routes_id: id },
      relations: ['startBranch', 'endBranch'],
    });
  }
  
  

  async deleteRoute(id: number) {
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
