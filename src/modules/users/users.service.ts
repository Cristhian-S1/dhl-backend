import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Repository } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from 'src/common/constants/roles.constant';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async findById(user_id: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { user_id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async update(user_id: number, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(user_id);
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async findByRole(role: UserRole): Promise<User[]> {
    return this.userRepo.find({ where: { role } });
  }

  async createWithRole(dto: Partial<User>, role: UserRole): Promise<User> {
    const user = this.userRepo.create({ ...dto, role });
    return this.userRepo.save(user);
  }
}
