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
  // Busca un usuario por su correo. Si no lo encuentra, lanza excepción.
  // Busca un usuario por su correo. Si no lo encuentra, lanza excepción.
  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  // Busca un usuario por su ID. Lanza error si no existe.
  async findById(user_id: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { user_id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  // Actualiza los datos de un usuario existente con los valores del DTO.
  async update(user_id: number, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(user_id);
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  // Obtiene todos los usuarios que tengan un rol específico (admin, client, courier).
  async findByRole(role: UserRole): Promise<User[]> {
    return this.userRepo.find({ where: { role } });
  }

  // Crea un nuevo usuario con un rol asignado.
  async createWithRole(dto: Partial<User>, role: UserRole): Promise<User> {
    const user = this.userRepo.create({ ...dto, role }); // Crea una nueva instancia con los datos recibidos y el rol
    return this.userRepo.save(user); // Persiste el usuario en la base de datos
  }
}
