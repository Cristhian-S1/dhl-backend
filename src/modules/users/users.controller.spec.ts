import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from 'src/database/entities/user.entity';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from 'src/common/constants/roles.constant';

// Mock mejorado de JwtAuthGuard
class MockJwtAuthGuard {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    if (!req.headers.authorization) {
      throw new UnauthorizedException();
    }
    // Simular usuario autenticado
    req.user = { user_id: 1 };
    return true;
  }
}

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: UsersService;

  const mockUser: User = {
    user_id: 1,
    email: 'test@example.com',
    password: 'hashedpassword',
    firstName: 'Test',
    lastName: 'User',
    phone: '+1234567890',
    role: 'client' as UserRole,
    isActive: true,
    assignments: [],
    sentPackages: [],
    receiverPackages: [],
    notifications: [],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: Reflector,
          useValue: {},
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockJwtAuthGuard)
      .compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAuthenticatedUser', () => {
    it('should return authenticated user', async () => {
      jest.spyOn(usersService, 'findById').mockResolvedValue(mockUser);

      const req = {
        user: { user_id: 1 },
        headers: { authorization: 'Bearer token' },
      } as any;

      const result = await controller.getAuthenticatedUser(req);
      expect(result).toEqual(mockUser);
      expect(usersService.findById).toHaveBeenCalledWith(1);
    });
  });

  describe('update', () => {
    it('should update a user', async () => {
      const updateDto: UpdateUserDto = {
        firstName: 'Updated',
        phone: '+0987654321',
      };

      const updatedUser = {
        ...mockUser,
        ...updateDto,
      };

      jest.spyOn(usersService, 'update').mockResolvedValue(updatedUser);

      const result = await controller.update(1, updateDto);
      expect(result).toEqual(updatedUser);
      expect(usersService.update).toHaveBeenCalledWith(1, updateDto);
    });
  });
});
