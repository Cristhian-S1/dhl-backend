/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { CreateCourierDto } from './dto/create-courier.dto';
import { UpdateCourierDto } from './dto/update-courier.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async createCourier(dto: CreateCourierDto): Promise<string> {
    const userExists = await this.userRepo.findOne({
      where: {
        email: dto.email,
        isActive: true,
      },
    });

    if (userExists) {
      throw new ConflictException('El email ya está en uso');
    }

    const hash = await bcrypt.hash(dto.password, 10);

    const newCourier = this.userRepo.create({
      ...dto,
      password: hash,
      role: 'courier',
    });

    await this.userRepo.save(newCourier);

    return 'courier successfully registered';
  }

  async findCouriers(): Promise<User[]> {
    const couriers = await this.userRepo.find({
      where: { role: 'courier', isActive: true },
    });
    return couriers;
  }

  async findCourier(id: number): Promise<User> {
    const courier = await this.userRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
        isActive: true,
      },
    });

    if (!courier) {
      throw new NotFoundException(
        `Repartidor con ID ${id} no encontrado o no es un repartidor`,
      );
    }

    return courier;
  }

  async updateCourier(id: number, dto: UpdateCourierDto): Promise<User | null> {
    const user = await this.userRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
        isActive: true,
      },
    });

    if (!user) {
      throw new NotFoundException(
        `Repartidor con ID ${id} no encontrado o no es un repartidor`,
      );
    }

    const isDataChanged = this.checkIfDataChanged(user, dto);
    if (!isDataChanged) {
      throw new BadRequestException(
        'No hay cambios en los datos del repartidor',
      );
    }

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    try {
      await this.userRepo.update(id, dto);
      return this.userRepo.findOneBy({ user_id: id });
    } catch (err) {
      throw new InternalServerErrorException(
        'Error al actualizar el repartidor',
      );
    }
  }

  async deleteCourier(id: number): Promise<{ deleted: boolean }> {
    const courier = await this.userRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
        isActive: true,
      },
    });

    if (!courier) {
      throw new NotFoundException(
        `Repartidor con ID ${id} no encontrado o no es un repartidor`,
      );
    }

    courier.isActive = false;
    await this.userRepo.save(courier);

    return { deleted: true };
  }

  private checkIfDataChanged(user: User, dto: UpdateCourierDto): boolean {
    let isChanged = false;

    if (dto.email && dto.email !== user.email) isChanged = true;
    if (dto.firstName && dto.firstName !== user.firstName) isChanged = true;
    if (dto.lastName && dto.lastName !== user.lastName) isChanged = true;
    if (dto.password && dto.password !== user.password) isChanged = true; // Este debe ser encriptado
    if (dto.phone && dto.phone !== user.phone) isChanged = true;

    return isChanged;
  }
}
