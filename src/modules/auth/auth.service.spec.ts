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
  let userRepo: jest.Mocked<Repository<User>>;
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
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('access_token'),
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    userRepo = module.get(getRepositoryToken(User));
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

      (userRepo.findOne as jest.Mock).mockResolvedValue(null);
      const hash = await bcrypt.hash(registerDto.password, 10);
      const newUser = { ...registerDto, password: hash };

      (userRepo.create as jest.Mock).mockReturnValue(newUser);
      (userRepo.save as jest.Mock).mockResolvedValue(newUser);

      const result = await authService.register(registerDto);

      expect(result).toEqual({ msg: 'user successfully registered' });
      expect(userRepo.save).toHaveBeenCalledWith(newUser);
    });

    it('should throw ConflictException if email already exists and is active', async () => {
      const registerDto: RegisterDto = {
        email: 'testuser@example.com',
        firstName: 'John',
        lastName: 'Doe',
        password: 'password123',
        phone: '+1234567890',
      };

      (userRepo.findOne as jest.Mock).mockResolvedValue({ email: 'testuser@example.com', isActive: true });

      await expect(authService.register(registerDto)).rejects.toThrowError(ConflictException);
    });
  });

  describe('validateUser', () => {
    it('should return user if credentials are valid', async () => {
      const email = 'testuser@example.com';
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        user_id: 1,
        email,
        role: 'user',
        password: hashedPassword,
        isActive: true,
      };

      (userRepo.findOne as jest.Mock).mockResolvedValue(user);

      const result = await authService.validateUser(email, password);
      expect(result).toEqual(user);
    });

    it('should return null if user does not exist', async () => {
      (userRepo.findOne as jest.Mock).mockResolvedValue(null);

      const result = await authService.validateUser('nonexistent@example.com', 'password123');
      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      const email = 'testuser@example.com';
      const user = {
        user_id: 1,
        email,
        role: 'user',
        password: await bcrypt.hash('password123', 10),
        isActive: true,
      };

      (userRepo.findOne as jest.Mock).mockResolvedValue(user);

      const result = await authService.validateUser(email, 'wrongPassword');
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
        email: loginDto.email,
        password: await bcrypt.hash('password123', 10),
        isActive: true,
      };

      authService.validateUser = jest.fn().mockResolvedValue(user);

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

      await expect(authService.login(loginDto)).rejects.toThrowError(UnauthorizedException);
    });
  });
});
