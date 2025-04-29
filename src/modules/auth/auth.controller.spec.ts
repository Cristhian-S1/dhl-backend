/* eslint-disable prettier/prettier */

import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
            validateUser: jest.fn(),
          },
        },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should return "user successfully registered" when valid data is passed', async () => {
      const registerDto: RegisterDto = {
        email: 'testuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
        phone: '+1234567890',
      };

      authService.register = jest
        .fn()
        .mockResolvedValue('user successfully registered');

      const result = await authController.register(registerDto);

      expect(result).toBe('user successfully registered');
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto: RegisterDto = {
        email: 'testuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
        phone: '+1234567890',
      };

      authService.register = jest
        .fn()
        .mockRejectedValue(new ConflictException('El email ya está en uso'));

      await expect(authController.register(registerDto)).rejects.toThrowError(
        ConflictException,
      );
    });
  });

  describe('login', () => {
    it('should return access token when valid credentials are provided', async () => {
      const loginDto: LoginDto = {
        email: 'testuser@example.com',
        password: 'password123',
      };

      const mockUser = {
        user_id: 1,
        role: 'client',
        email: 'testuser@example.com',
        password: 'password123',
      };

      // Simula que validateUser devuelve el usuario
      authService.validateUser = jest.fn().mockResolvedValue(mockUser);

      // Simula el retorno de un access_token cuando el login es exitoso
      authService.login = jest
        .fn()
        .mockResolvedValue({ access_token: 'some_token' });

      const result = await authController.login(loginDto);

      expect(result).toHaveProperty('access_token');
      expect(result.access_token).toBeDefined();
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      const loginDto: LoginDto = {
        email: 'testuser@example.com',
        password: 'wrongpassword',
      };

      // Simula que validateUser retorna null (usuario no encontrado)
      authService.validateUser = jest.fn().mockResolvedValue(null);

      // Simula que el login falla y lanza UnauthorizedException
      authService.login = jest
        .fn()
        .mockRejectedValue(new UnauthorizedException('Credenciales inválidas'));

      // Espera que se lance la excepción UnauthorizedException
      await expect(authController.login(loginDto)).rejects.toThrowError(
        UnauthorizedException,
      );
    });
  });
});
