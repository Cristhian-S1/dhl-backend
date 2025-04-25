/* eslint-disable prettier/prettier */

/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable , NotFoundException, InternalServerErrorException  } from '@nestjs/common';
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
  
    // Excluir la contraseña de los objetos antes de devolverlos
    return couriers.map(({ password, ...courier }) => courier);
  }
  

  async updateCourier(id: number, dto: UpdateCourierDto) {
    const user = await this.userRepo.findOneBy({ user_id: id });
    if (!user) {
      throw new NotFoundException(`Repartidor con ID ${id} no encontrado`);
    }
  
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
  
    try {
      await this.userRepo.update(id, dto);
      return this.userRepo.findOneBy({ user_id: id });
    } catch (err) {
      throw new InternalServerErrorException('Error al actualizar el repartidor');
    }
  }
  async deleteCourier(id: number) {
    await this.userRepo.delete(id);
    return { deleted: true };
  }
}
