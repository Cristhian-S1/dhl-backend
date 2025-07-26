import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Repository } from 'typeorm';
import { CreateCourierDto } from './dto/create-courier.dto';
import * as bcrypt from 'bcrypt';
import { UpdateCourierDto } from './dto/update-courier.dto';

@Injectable()
export class CouriersService {
  constructor(
    @InjectRepository(User)
    private courierRepo: Repository<User>,
  ) {}

  async create(dto: CreateCourierDto): Promise<User> {
    // Verificar si el email ya está registrado
    const exists = await this.courierRepo.findOne({
      where: { email: dto.email },
    });

    // No permitir duplicados activos
    if (exists && exists.isActive)
      throw new ConflictException('El correo ya está en uso');

    // Encriptar contraseña antes de almacenarla
    const password = await bcrypt.hash(dto.password, 10);
    // Crear repartidor con rol específico y estado activo
    const newCourier = this.courierRepo.create({
      ...dto,
      password,
      role: 'courier',
      isActive: true,
    });

    return await this.courierRepo.save(newCourier);
  }

  async findAll(): Promise<User[]> {
    // Solo repartidores activos
    return await this.courierRepo.find({
      where: { role: 'courier', isActive: true },
    });
  }

  async findOne(id: number): Promise<User> {
    // Buscar repartidor activo por ID
    const courier = await this.courierRepo.findOne({
      where: { user_id: id, role: 'courier', isActive: true },
    });

    if (!courier) {
      throw new NotFoundException(`Repartidor con ID ${id} no encontrado`);
    }

    return courier;
  }

  async update(id: number, dto: UpdateCourierDto): Promise<User> {
    // Validar que el repartidor exista y esté activo
    const courier = await this.courierRepo.findOneBy({
      user_id: id,
      role: 'courier',
      isActive: true,
    });

    if (!courier) {
      throw new NotFoundException('Repartidor no encontrado');
    }
    // Si se actualiza la contraseña, encriptarla
    if (dto.password) {
      courier.password = await bcrypt.hash(dto.password, 10);
    }

    // Actualizar solo campos permitidos y solo asignamos los campos relevantes
    courier.firstName = dto.firstName ?? courier.firstName;
    courier.lastName = dto.lastName ?? courier.lastName;
    courier.phone = dto.phone ?? courier.phone;

    await this.courierRepo.save(courier);

    return courier;
  }

  async remove(id: number): Promise<{ msg: string }> {
    // Buscar repartidor con sus asignaciones
    const courier = await this.courierRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
        isActive: true,
      },
      relations: ['assignments'],
    });

    if (!courier) {
      throw new NotFoundException('Repartidor no encontrado');
    }
    // Verificar que no tenga asignaciones activas
    const hasNonCompleted = courier.assignments.some(
      (a) => a.status !== 'completed',
    );

    if (hasNonCompleted) {
      throw new BadRequestException(
        'El repartidor tiene listas activas (pending o in_progress)',
      );
    }

    // Soft delete: desactivar en lugar de borrar
    courier.isActive = false;
    await this.courierRepo.save(courier);

    return { msg: 'Repartidor desactivado correctamente' };
  }
}
