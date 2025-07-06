import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { Not, Repository } from 'typeorm';
import { CreateRouteDto } from './dto/create-route.dto';
import { UpdateRouteDto } from './dto/update-route.dto';

@Injectable()
export class RouteService {
  constructor(
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
    @InjectRepository(Branch)
    private branchRepo: Repository<Branch>,
  ) {}

  async create(createDto: CreateRouteDto): Promise<Route> {
    const { origin_id, destination_id } = createDto;

    if (origin_id === destination_id) {
      throw new HttpException(
        'Las sucursales deben ser distintas',
        HttpStatus.BAD_REQUEST,
      );
    }

    const [origin, destination] = await Promise.all([
      this.branchRepo.findOne({
        where: { branch_id: origin_id, isActive: true },
      }),
      this.branchRepo.findOne({
        where: { branch_id: destination_id, isActive: true },
      }),
    ]);

    if (!origin || !destination) {
      throw new NotFoundException(
        'Sucursal de origen o destino no encontrada o inactiva',
      );
    }

    const existingRoute = await this.routeRepo.findOne({
      where: [
        {
          origin: { branch_id: origin_id },
          destination: { branch_id: destination_id },
          isActive: true,
        },
        {
          origin: { branch_id: destination_id },
          destination: { branch_id: origin_id },
          isActive: true,
        },
      ],
      relations: ['origin', 'destination'],
    });

    if (existingRoute) {
      throw new HttpException(
        'Ya existe una ruta activa entre estas sucursales',
        HttpStatus.CONFLICT,
      );
    }

    const route = this.routeRepo.create({
      ...createDto,
      origin,
      destination,
    });

    return await this.routeRepo.save(route);
  }

  async findAll(): Promise<Route[]> {
    return this.routeRepo.find({
      where: { isActive: true },
      relations: ['origin', 'destination'],
    });
  }

  async findOne(id: number): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true },
      relations: ['origin', 'destination'],
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada o inactiva');
    }

    return route;
  }

  async update(id: number, updateDto: UpdateRouteDto): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true },
      relations: ['origin', 'destination'],
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada o inactiva');
    }

    const { origin_id, destination_id } = updateDto;

    if (origin_id && destination_id && origin_id === destination_id) {
      throw new HttpException(
        'Sucursal de origen y destino deben ser distintas',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (origin_id || destination_id) {
      const newOrigin = origin_id
        ? await this.branchRepo.findOne({
            where: { branch_id: origin_id, isActive: true },
          })
        : route.origin;
      const newDestination = destination_id
        ? await this.branchRepo.findOne({
            where: { branch_id: destination_id, isActive: true },
          })
        : route.destination;

      if (!newOrigin || !newDestination) {
        throw new NotFoundException(
          'Sucursal nueva de origen o destino no encontrada o inactiva',
        );
      }

      const conflictingRoute = await this.routeRepo.findOne({
        where: [
          {
            origin: { branch_id: newOrigin.branch_id },
            destination: { branch_id: newDestination.branch_id },
            isActive: true,
            route_id: Not(id),
          },
          {
            origin: { branch_id: newDestination.branch_id },
            destination: { branch_id: newOrigin.branch_id },
            isActive: true,
            route_id: Not(id),
          },
        ],
        relations: ['origin', 'destination'],
      });

      if (conflictingRoute) {
        throw new HttpException(
          'Ya existe otra ruta activa entre estas sucursales',
          HttpStatus.CONFLICT,
        );
      }

      route.origin = newOrigin;
      route.destination = newDestination;
    }

    Object.assign(route, updateDto);
    return this.routeRepo.save(route);
  }

  async remove(id: number): Promise<{ msg: string }> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true },
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada');
    }

    route.isActive = false;
    await this.routeRepo.save(route);

    return { msg: 'Ruta desactivada exitosamente' };
  }
}
