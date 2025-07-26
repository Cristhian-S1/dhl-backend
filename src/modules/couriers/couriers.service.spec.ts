import { Test, TestingModule } from '@nestjs/testing';
import { CouriersService } from './couriers.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';

const courierMock: Partial<User> = {
  user_id: 1,
  email: 'correo@ejemplo.com',
  password: 'hashedPass',
  firstName: 'Juan',
  lastName: 'Pérez',
  phone: '+56992682394',
  role: 'courier',
  isActive: true,
  assignments: [],
};

describe('CouriersService', () => {
  let service: CouriersService;
  let repo: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouriersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOneBy: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CouriersService>(CouriersService);
    repo = module.get(getRepositoryToken(User));
  });

  it('should create a courier if email not taken', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.create.mockReturnValue(courierMock as User);
    repo.save.mockResolvedValue(courierMock as User);

    const result = await service.create({
      email: 'correo@ejemplo.com',
      password: '123456',
      firstName: 'Juan',
      lastName: 'Pérez',
      phone: '+56992682394',
    });

    expect(result).toEqual(courierMock);
  });

  it('should throw if email already in use', async () => {
    repo.findOne.mockResolvedValue({ ...courierMock, isActive: true } as User);
    await expect(
      service.create({
        email: 'correo@ejemplo.com',
        password: '123456',
        firstName: 'Juan',
        lastName: 'Pérez',
        phone: '+56992682394',
      })
    ).rejects.toThrow(ConflictException);
  });

  it('should return all active couriers', async () => {
    repo.find.mockResolvedValue([courierMock] as User[]);
    const result = await service.findAll();
    expect(result).toEqual([courierMock]);
  });

  it('should find one courier by id', async () => {
    repo.findOne.mockResolvedValue(courierMock as User);
    const result = await service.findOne(1);
    expect(result).toEqual(courierMock);
  });

  it('should throw if courier not found by id', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.findOne(1)).rejects.toThrow(NotFoundException);
  });

  it('should update courier', async () => {
    repo.findOneBy.mockResolvedValue(courierMock as User);
    repo.save.mockResolvedValue({ ...courierMock, firstName: 'Carlos' } as User);

    const result = await service.update(1, { firstName: 'Carlos' });
    expect(result.firstName).toBe('Carlos');
  });

  it('should throw on update if courier not found', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.update(1, {})).rejects.toThrow(NotFoundException);
  });

  it('should remove (soft delete) courier', async () => {
    repo.findOne.mockResolvedValue({ ...courierMock, assignments: [] } as User);
    repo.save.mockResolvedValue({ ...courierMock, isActive: false } as User);

    const result = await service.remove(1);
    expect(result.msg).toBe('Repartidor desactivado correctamente');
  });

  it('should throw if courier not found on remove', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.remove(1)).rejects.toThrow(NotFoundException);
  });

  it('should throw if courier has active assignments', async () => {
    repo.findOne.mockResolvedValue({
      ...courierMock,
      assignments: [{ status: 'pending' }],
    } as User);
    await expect(service.remove(1)).rejects.toThrow(BadRequestException);
  });
});