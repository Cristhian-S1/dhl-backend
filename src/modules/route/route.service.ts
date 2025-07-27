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

  // Crear una nueva ruta
  async create(createDto: CreateRouteDto): Promise<Route> {
    const { origin_id, destination_id } = createDto;

    //origen y destino no pueden ser iguales
    if (origin_id === destination_id) {
      throw new HttpException(
        'Las sucursales deben ser distintas',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Buscar sucursales de origen y destino (solo activas)
    const [origin, destination] = await Promise.all([
      this.branchRepo.findOne({
        where: { branch_id: origin_id, isActive: true },
      }),
      this.branchRepo.findOne({
        where: { branch_id: destination_id, isActive: true },
      }),
    ]);

    // Verificar existencia de sucursales
    if (!origin || !destination) {
      throw new NotFoundException(
        'Sucursal de origen o destino no encontrada o inactiva',
      );
    }
    // Verificar si ya existe una ruta activa entre estas sucursales (en cualquier dirección)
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

    // Prevenir duplicados bidireccionales
    if (existingRoute) {
      throw new HttpException(
        'Ya existe una ruta activa entre estas sucursales',
        HttpStatus.CONFLICT,
      );
    }

    // Crear y guardar la nueva ruta
    const route = this.routeRepo.create({
      ...createDto,
      origin,
      destination,
    });

    return await this.routeRepo.save(route);
  }

  // Obtener todas las rutas activas
  async findAll(): Promise<Route[]> {
    return this.routeRepo.find({
      where: { isActive: true }, // Solo rutas activas
      relations: ['origin', 'destination'], // Cargar relaciones
    });
  }

  // Obtener una ruta por ID
  async findOne(id: number): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true }, // Solo activas
      relations: ['origin', 'destination'], // Cargar relaciones
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada o inactiva');
    }

    return route;
  }

  // Actualizar una ruta existente
  async update(id: number, updateDto: UpdateRouteDto): Promise<Route> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true }, // Solo rutas activas
      relations: ['origin', 'destination'], // Cargar relaciones
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada o inactiva');
    }

    const { origin_id, destination_id } = updateDto;
    // origen y destino no pueden ser iguales si se actualizan ambos
    if (origin_id && destination_id && origin_id === destination_id) {
      throw new HttpException(
        'Sucursal de origen y destino deben ser distintas',
        HttpStatus.BAD_REQUEST,
      );
    }
    // Si se actualizan las sucursales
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
      // Verificar existencia de nuevas sucursales
      if (!newOrigin || !newDestination) {
        throw new NotFoundException(
          'Sucursal nueva de origen o destino no encontrada o inactiva',
        );
      }

      // Verificar conflicto con otras rutas activas (excluyendo la actual)
      const conflictingRoute = await this.routeRepo.findOne({
        where: [
          {
            origin: { branch_id: newOrigin.branch_id },
            destination: { branch_id: newDestination.branch_id },
            isActive: true,
            route_id: Not(id), // Excluir la ruta actual
          },
          {
            origin: { branch_id: newDestination.branch_id },
            destination: { branch_id: newOrigin.branch_id },
            isActive: true,
            route_id: Not(id), // Excluir la ruta actual
          },
        ],
        relations: ['origin', 'destination'],
      });

      // Prevenir duplicados bidireccionales
      if (conflictingRoute) {
        throw new HttpException(
          'Ya existe otra ruta activa entre estas sucursales',
          HttpStatus.CONFLICT,
        );
      }

      // Actualizar relaciones
      route.origin = newOrigin;
      route.destination = newDestination;
    }

    // Actualizar otros campos
    Object.assign(route, updateDto);
    return this.routeRepo.save(route);
  }

  // Eliminar (desactivar) una ruta
  async remove(id: number): Promise<{ msg: string }> {
    const route = await this.routeRepo.findOne({
      where: { route_id: id, isActive: true }, // Solo rutas activas
    });

    if (!route) {
      throw new NotFoundException('Ruta no encontrada');
    }

    // Soft delete: marcar como inactiva
    route.isActive = false;
    await this.routeRepo.save(route);

    return { msg: 'Ruta desactivada exitosamente' };
  }
}
