import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { DeliveryVan } from 'src/database/entities/delivery-van.entity';
import { Repository } from 'typeorm';
import { CreateDeliveryVanDto } from './dto/create-delivery-van.dto';
import { UpdateDeliveryVanDto } from './dto/update-delivery-van.dto';

@Injectable()
export class DeliveryVanService {
  constructor(
    @InjectRepository(DeliveryVan)
    private readonly deliveryVanRepository: Repository<DeliveryVan>,
    @InjectRepository(Branch)
    private readonly branchRepository: Repository<Branch>,
  ) {}

  async create(dto: CreateDeliveryVanDto): Promise<DeliveryVan> {
    // Verificar placa única
    const existing = await this.deliveryVanRepository.findOne({
      where: { license_plate: dto.license_plate, isActive: true },
    });

    if (existing) {
      throw new ConflictException('Ya existe una van activa con esa placa');
    }

    // Validar sucursal asignada
    const branch = await this.branchRepository.findOne({
      where: { branch_id: dto.branch_id, isActive: true },
    });

    if (!branch) {
      throw new NotFoundException('La sucursal no existe o está inactiva');
    }

    // Crear nueva van
    const van = this.deliveryVanRepository.create({
      ...dto,
      branch, // Relación con sucursal
    });

    return this.deliveryVanRepository.save(van);
  }

  async findAll(): Promise<DeliveryVan[]> {
    // Solo vans activas con relación a sucursal
    return this.deliveryVanRepository.find({
      where: { isActive: true },
      relations: ['branch'],
    });
  }

  async findByBranch(branch_id: number): Promise<DeliveryVan[]> {
    // Validar sucursal existente
    const branch = await this.branchRepository.findOne({
      where: { branch_id, isActive: true },
    });

    if (!branch) {
      throw new NotFoundException('Sucursal no encontrada o inactiva');
    }

    // Obtener vans de la sucursal
    return this.deliveryVanRepository.find({
      where: { branch: { branch_id }, isActive: true },
      relations: ['branch'],
    });
  }

  async findOne(id: number): Promise<DeliveryVan> {
    // Buscar van activa con relación a sucursal
    const van = await this.deliveryVanRepository.findOne({
      where: { van_id: id, isActive: true },
      relations: ['branch'],
    });

    if (!van) {
      throw new NotFoundException('Van no encontrada');
    }

    return van;
  }

  async update(id: number, dto: UpdateDeliveryVanDto): Promise<DeliveryVan> {
    const van = await this.deliveryVanRepository.findOne({
      where: { van_id: id },
      relations: ['branch'],
    });

    if (!van) {
      throw new NotFoundException('Van no encontrada');
    }

    // Si incluye un nuevo branch_id, validamos que exista y esté activa
    if (dto.branch_id) {
      const branch = await this.branchRepository.findOne({
        where: { branch_id: dto.branch_id, isActive: true },
      });

      if (!branch) {
        throw new NotFoundException(
          'La sucursal asignada no existe o está inactiva',
        );
      }

      van.branch = branch;
    }

    // Actualizar campos simples si existen en dto
    if (dto.capacity !== undefined) van.capacity = dto.capacity;
    if (dto.volumen_capacity !== undefined)
      van.volumen_capacity = dto.volumen_capacity;
    if (dto.isInUse !== undefined) van.isInUse = dto.isInUse;
    if (dto.isActive !== undefined) van.isActive = dto.isActive;

    return this.deliveryVanRepository.save(van);
  }

  async remove(id: number): Promise<{ msg: string }> {
    // Validar que la van existe y está activa
    const van = await this.deliveryVanRepository.findOne({
      where: { van_id: id, isActive: true },
    });

    if (!van) {
      throw new NotFoundException('Van no encontrada');
    }

    // No se puede eliminar si está en uso
    if (van.isInUse) {
      throw new ConflictException(
        'No se puede eliminar una van que está en uso',
      );
    }

    // Soft delete
    van.isActive = false;
    await this.deliveryVanRepository.save(van);

    return { msg: 'Van eliminada correctamente (soft delete)' };
  }
}
