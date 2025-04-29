/* eslint-disable prettier/prettier */

import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '../../database/entities/user.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

describe('AuthService', () => {
  let authService: AuthService;
  let userRepo: Repository<User>;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    userRepo = module.get<Repository<User>>(getRepositoryToken(User));
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      const registerDto: RegisterDto = {
        email: 'testuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
        phone: '+1234567890',
      };

      const userExists = null; // Simulamos que el usuario no existe
      userRepo.findOne = jest.fn().mockResolvedValue(userExists);

      const hash = await bcrypt.hash(registerDto.password, 10); // Usamos bcrypt para crear el hash real

      const newUser = {
        ...registerDto,
        password: hash,
      };
      userRepo.create = jest.fn().mockReturnValue(newUser);
      userRepo.save = jest.fn().mockResolvedValue(newUser);

      const result = await authService.register(registerDto);

      expect(result).toBe('user successfully registered');
      expect(userRepo.save).toHaveBeenCalledWith(newUser);
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto: RegisterDto = {
        email: 'testuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
        phone: '+1234567890',
      };

      const userExists = { email: 'testuser@example.com' }; // Simulamos que el usuario ya existe
      userRepo.findOne = jest.fn().mockResolvedValue(userExists);

      await expect(authService.register(registerDto)).rejects.toThrowError(
        ConflictException,
      );
    });
  });

  describe('validateUser', () => {
    it('should return user if credentials are valid', async () => {
      const email = 'testuser@example.com';
      const password = 'password123';
      const user = { email, password: await bcrypt.hash(password, 10) }; // Usamos bcrypt para el hash

      userRepo.createQueryBuilder = jest.fn().mockReturnValue({
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(user),
      });

      const result = await authService.validateUser(email, password);

      expect(result).toEqual(user);
    });

    it('should return null if user does not exist', async () => {
      const email = 'nonexistent@example.com';
      const password = 'password123';

      userRepo.createQueryBuilder = jest.fn().mockReturnValue({
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      });

      const result = await authService.validateUser(email, password);

      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      const email = 'testuser@example.com';
      const password = 'wrongPassword';
      const user = { email, password: await bcrypt.hash('password123', 10) }; // Usamos bcrypt para el hash

      userRepo.createQueryBuilder = jest.fn().mockReturnValue({
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(user),
      });

      const result = await authService.validateUser(email, password);

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return an access token when login is successful', async () => {
      const loginDto: LoginDto = {
        email: 'testuser@example.com',
        password: 'password123',
      };

      const user = {
        user_id: 1,
        role: 'admin',
        email: 'testuser@example.com',
        password: await bcrypt.hash('password123', 10), // Usamos bcrypt para el hash
      };

      authService.validateUser = jest.fn().mockResolvedValue(user);

      const payload = { sub: user.user_id, role: user.role, email: user.email };
      jwtService.sign = jest.fn().mockReturnValue('access_token');

      const result = await authService.login(loginDto);

      expect(result).toHaveProperty('access_token');
      expect(result.access_token).toBe('access_token');
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      const loginDto: LoginDto = {
        email: 'testuser@example.com',
        password: 'wrongPassword',
      };

      authService.validateUser = jest.fn().mockResolvedValue(null);

      await expect(authService.login(loginDto)).rejects.toThrowError(
        UnauthorizedException,
      );
    });
  });
});
