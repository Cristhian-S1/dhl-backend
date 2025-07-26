import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ConflictException, UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    authController = moduleRef.get<AuthController>(AuthController);
    authService = moduleRef.get<AuthService>(AuthService);
  });

  describe('register', () => {
    it('should call authService.register and return success message', async () => {
      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
        phone: '+1234567890',
      };

      const result = { msg: 'user successfully registered' };
      jest.spyOn(authService, 'register').mockResolvedValue(result);

      const response = await authController.register(dto);
      expect(response).toEqual(result);
      expect(authService.register).toHaveBeenCalledWith(dto);
    });

    it('should throw ConflictException if email already exists', async () => {
      const dto: RegisterDto = {
        email: 'existing@example.com',
        password: 'Password123!',
        firstName: 'Test',
        lastName: 'User',
        phone: '+1234567890',
      };

      jest
        .spyOn(authService, 'register')
        .mockRejectedValue(new ConflictException('Email already exists'));

      await expect(authController.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should call authService.login and return access token', async () => {
      const dto: LoginDto = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const result = {
        access_token: 'mocked.jwt.token',
      };

      jest.spyOn(authService, 'login').mockResolvedValue(result);

      const response = await authController.login(dto);
      expect(response).toEqual(result);
      expect(authService.login).toHaveBeenCalledWith(dto);
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      const dto: LoginDto = {
        email: 'wrong@example.com',
        password: 'invalid',
      };

      jest
        .spyOn(authService, 'login')
        .mockRejectedValue(new UnauthorizedException('Invalid credentials'));

      await expect(authController.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
