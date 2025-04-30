/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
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

  async createCourier(dto: CreateCourierDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const newCourier = this.userRepo.create({
      ...dto,
      password: hashedPassword,
      role: 'courier',
    });
    return this.userRepo.save(newCourier);
  }

  async findCouriers() {
    const couriers = await this.userRepo.find({
      where: { role: 'courier' },
    });
    return couriers.map(({ password, ...courier }) => courier);
  }

  async findCourier(id: number) {
    const courier = await this.userRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
      },
    });

    if (!courier) {
      throw new NotFoundException(
        `Repartidor con ID ${id} no encontrado o no es un repartidor`,
      );
    }

    return courier;
  }

  async updateCourier(id: number, dto: UpdateCourierDto) {
    const user = await this.userRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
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

  async deleteCourier(id: number) {
    const courier = await this.userRepo.findOne({
      where: {
        user_id: id,
        role: 'courier',
      },
    });

    if (!courier) {
      throw new NotFoundException(
        `Repartidor con ID ${id} no encontrado o no es un repartidor`,
      );
    }

    await this.userRepo.delete(id);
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
