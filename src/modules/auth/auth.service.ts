import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';

import { User } from '../../database/entities/user.entity';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  /* registra un nuevo usuario en la base de datos */
  async register(dto: RegisterDto): Promise<{ msg: string }> {
    const userExists = await this.userRepo.findOne({
      where: { email: dto.email },
    });

    /* verifica si ya existe un usuario activo con el mismo correo*/
    if (userExists && userExists.isActive) {
      throw new ConflictException('El email ya está en uso');
    }

    /* si no existe, encripta la contraseña y guarda el nuevo usuario*/
    const hash = await bcrypt.hash(dto.password, 10);
    const newUser = this.userRepo.create({ ...dto, password: hash });

    await this.userRepo.save(newUser);
    return { msg: 'user successfully registered' };
  }

  /*valida las credenciales del usuario*/
  async validateUser(email: string, password: string): Promise<User | null> {
    /* busca un usuario activo por email*/
    const user = await this.userRepo.findOne({
      where: { email, isActive: true },
      select: ['user_id', 'email', 'role', 'password'],
    });
    /*si no existe retorna null */
    if (!user) return null;
    /*si la clave es invalida retorna null */
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) return null;
    /*se acredita y se retorna el usuario */
    return user;
  }

  /*Inicia sesión y genera un token JWT para el usuario autenticado*/
  async login(dto: LoginDto): Promise<{ access_token: string }> {
    /*se validan las credenciales */
    const user = await this.validateUser(dto.email, dto.password);

    if (!user) throw new UnauthorizedException('Credenciales inválidas');
    /*se genera un token para el usuario y lo retorna */
    const payload = {
      sub: user.user_id,
      role: user.role,
      email: user.email,
    };

    const token = this.jwtService.sign(payload);

    return { access_token: token };
  }
}
