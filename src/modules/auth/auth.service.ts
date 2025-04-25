/* eslint-disable prettier/prettier */

import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../../database/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
//import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<string> {
    const userExists = await this.userRepo.findOne({
      where: { email: dto.email },
    });
    if (userExists) {
      throw new ConflictException('El email ya está en uso');
    }

    const hash = await bcrypt.hash(dto.password, 10);
    const newUser = this.userRepo.create({ ...dto, password: hash });

    await this.userRepo.save(newUser);

    return 'user successfully registered';
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return null;

    return user;
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    console.log('Iniciando proceso de login con email:', dto.email);
    
    const user = await this.validateUser(dto.email, dto.password);
    
    if (!user) {
      console.log('Credenciales inválidas para el email:', dto.email);
      throw new UnauthorizedException('Credenciales inválidas');
    }
  
    const payload = { sub: user.user_id, role: user.role, email: user.email };
    const token = this.jwtService.sign(payload);

  
    console.log('Token generado para el usuario:', dto.email);
  
    return {
      access_token: token,
    };
  }
  
}
