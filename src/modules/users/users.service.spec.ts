import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRole } from 'src/common/constants/roles.constant';
import { NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
  let service: UsersService;
  let userRepo: Repository<User>;

  const mockUser: User = {
    user_id: 1,
    email: 'test@example.com',
    password: 'hashedpassword',
    firstName: 'Test',
    lastName: 'User',
    phone: '+1234567890',
    role: 'client' as UserRole, // Corregido: usar string literal
    isActive: true,
    assignments: [],
    sentPackages: [],
    receiverPackages: [],
    notifications: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    userRepo = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByEmail', () => {
    it('should return a user by email', async () => {
      jest.spyOn(userRepo, 'findOne').mockResolvedValue(mockUser);
      const result = await service.findByEmail('test@example.com');
      expect(result).toEqual(mockUser);
      expect(userRepo.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userRepo, 'findOne').mockResolvedValue(null);
      await expect(service.findByEmail('notfound@example.com')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      jest.spyOn(userRepo, 'findOne').mockResolvedValue(mockUser);
      const result = await service.findById(1);
      expect(result).toEqual(mockUser);
      expect(userRepo.findOne).toHaveBeenCalledWith({ where: { user_id: 1 } });
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(userRepo, 'findOne').mockResolvedValue(null);
      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateDto: UpdateUserDto = {
        firstName: 'Updated',
        phone: '+0987654321',
      };

      jest.spyOn(service, 'findById').mockResolvedValue(mockUser);
      jest.spyOn(userRepo, 'save').mockResolvedValue({
        ...mockUser,
        ...updateDto,
      });

      const result = await service.update(1, updateDto);
      expect(result).toEqual({
        ...mockUser,
        ...updateDto,
      });
      expect(service.findById).toHaveBeenCalledWith(1);
      expect(userRepo.save).toHaveBeenCalled();
    });
  });

  describe('findByRole', () => {
    it('should return users by role', async () => {
      const users = [mockUser];
      jest.spyOn(userRepo, 'find').mockResolvedValue(users);
      const result = await service.findByRole('courier' as UserRole); // Corregido: usar string literal
      expect(result).toEqual(users);
      expect(userRepo.find).toHaveBeenCalledWith({
        where: { role: 'courier' },
      });
    });
  });

  describe('createWithRole', () => {
    it('should create a user with specific role', async () => {
      const createDto: Partial<User> = {
        email: 'new@example.com',
        password: 'newpassword',
        firstName: 'New',
        lastName: 'User',
        phone: '+1122334455',
      };

      const newUser = {
        ...createDto,
        role: 'admin' as UserRole, // Corregido: usar string literal
        user_id: 2,
      } as User;

      jest.spyOn(userRepo, 'create').mockReturnValue(newUser);
      jest.spyOn(userRepo, 'save').mockResolvedValue(newUser);

      const result = await service.createWithRole(
        createDto,
        'admin' as UserRole,
      );
      expect(result).toEqual(newUser);
      expect(userRepo.create).toHaveBeenCalledWith({
        ...createDto,
        role: 'admin',
      });
      expect(userRepo.save).toHaveBeenCalledWith(newUser);
    });
  });
});
