import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';
import { CreateDeliveryVanDTO } from './dto/create-deliveryvan.dto';
import { UpdateDeliveryVanDTO } from './dto/update-deliveryvan.dto';
import { Branch } from 'src/database/entities/branch.entity';
import { Package } from 'src/database/entities/package.entity';
import { PackageListAssignment } from 'src/database/entities/package-assignment.entity';

@Injectable()
export class DeliveryVanService {
  constructor(
    @InjectRepository(DeliveryVans)
    private deliveryVansRepository: Repository<DeliveryVans>,

    @InjectRepository(Branch)
    private branchRepository: Repository<Branch>,

    @InjectRepository(Package)
    private packageRepository: Repository<Package>,

    @InjectRepository(PackageListAssignment)
    private packageListAssignmentRepository: Repository<PackageListAssignment>,
  ) {}

  async create(dto: CreateDeliveryVanDTO): Promise<DeliveryVans> {
    const existe = await this.deliveryVansRepository.findOne({
      where: { license_plate: dto.license_plate },
    });

    if (existe) {
      throw new BadRequestException('Ya existe una van con esa patente.');
    }

    if (dto.branches_id !== undefined && dto.branches_id !== null) {
      const branch = await this.branchRepository.findOne({
        where: { branches_id: dto.branches_id, isActive: true },
      });

      if (!branch) {
        throw new BadRequestException(
          'La sucursal especificada no existe o no está activa.',
        );
      }
    }

    const nuevaVan = this.deliveryVansRepository.create({
      ...dto,
      isActive: true,
      isInUse: false,
    });

    return await this.deliveryVansRepository.save(nuevaVan);
  }

  async findAll(): Promise<DeliveryVans[]> {
    const vans = await this.deliveryVansRepository.find();
    if (vans.length === 0) {
      throw new NotFoundException('No se han creado Delivery Vans.');
    }
    return vans;
  }

  async findOne(id: number): Promise<DeliveryVans> {
    const van = await this.deliveryVansRepository.findOne({
      where: { van_id: id },
    });

    if (!van) {
      throw new NotFoundException('Van no encontrada.');
    }
    return van;
  }

  async update(id: number, dto: UpdateDeliveryVanDTO): Promise<DeliveryVans> {
    const existeVan = await this.findOne(id);

    if (dto.license_plate) {
      const placaExistente = await this.deliveryVansRepository.findOne({
        where: { license_plate: dto.license_plate },
      });

      if (placaExistente && placaExistente.van_id !== id) {
        throw new BadRequestException(
          'Ya existe otra van con esa patente.',
        );
      }
    }

    if (dto.branches_id !== undefined && dto.branches_id !== null) {
      const branch = await this.branchRepository.findOne({
        where: { branches_id: dto.branches_id, isActive: true },
      });

      if (!branch) {
        throw new BadRequestException(
          'La sucursal especificada no existe o no está activa.',
        );
      }
    }

    Object.assign(existeVan, dto);
    return await this.deliveryVansRepository.save(existeVan);
  }

  async delete(id: number): Promise<{ message: string }> {
    const van = await this.deliveryVansRepository.findOne({
      where: { van_id: id },
    });

    if (!van) {
      throw new NotFoundException('Van no encontrada.');
    }

    if (!van.isActive) {
      throw new BadRequestException('La van ya está desactivada.');
    }

    // Verificar si tiene asignaciones 'en progreso'
    const tieneEnProgreso = await this.packageListAssignmentRepository.count({
      where: { van_id: id, status: 'en progreso' },
    });

    if (tieneEnProgreso > 0) {
      throw new BadRequestException(
        'No se puede desactivar la van porque tiene asignaciones en progreso.'
      );
    }

    // Desvincular asignaciones con status 'creado'
    const tieneEnCreado = await this.packageListAssignmentRepository.count({
      where: { van_id: id, status: 'creado' },
    });

    if (tieneEnCreado > 0) {
      await this.packageListAssignmentRepository.update(
        { van_id: id, status: 'creado' },
        { van_id: null }
      );
    }

    // Desactivar lógicamente la van
    van.isActive = false;
    await this.deliveryVansRepository.save(van);

    return { message: `Van con ID ${id} desactivada correctamente.` };
  }


}
