/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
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

  findCouriers() {
    return this.userRepo.find({ where: { role: 'courier' } });
  }

  async updateCourier(id: number, dto: UpdateCourierDto) {
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
    await this.userRepo.update(id, dto);
    return this.userRepo.findOneBy({ user_id: id });
  }

  async deleteCourier(id: number) {
    await this.userRepo.delete(id);
    return { deleted: true };
  }
}
