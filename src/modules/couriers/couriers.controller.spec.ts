import { Test, TestingModule } from '@nestjs/testing';
import { CouriersController } from './couriers.controller';
import { CouriersService } from './couriers.service';
import { CreateCourierDto } from './dto/create-courier.dto';
import { UpdateCourierDto } from './dto/update-courier.dto';

const mockCourier = {
  user_id: 1,
  email: 'correo@ejemplo.com',
  password: 'hashedPass',
  firstName: 'Juan',
  lastName: 'Pérez',
  phone: '+56992682394',
  role: 'courier',
  isActive: true,
};

describe('CouriersController', () => {
  let controller: CouriersController;
  let service: CouriersService;

  const serviceMock = {
    create: jest.fn().mockResolvedValue(mockCourier),
    findAll: jest.fn().mockResolvedValue([mockCourier]),
    findOne: jest.fn().mockResolvedValue(mockCourier),
    update: jest.fn().mockResolvedValue({ ...mockCourier, firstName: 'Carlos' }),
    remove: jest.fn().mockResolvedValue({ msg: 'Repartidor desactivado correctamente' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CouriersController],
      providers: [{ provide: CouriersService, useValue: serviceMock }],
    }).compile();

    controller = module.get<CouriersController>(CouriersController);
    service = module.get<CouriersService>(CouriersService);
  });

  it('should create a courier', async () => {
    const dto: CreateCourierDto = {
      email: 'correo@ejemplo.com',
      password: '123456',
      firstName: 'Juan',
      lastName: 'Pérez',
      phone: '+56992682394',
    };

    expect(await controller.create(dto)).toEqual(mockCourier);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should return all couriers', async () => {
    expect(await controller.findAll()).toEqual([mockCourier]);
  });

  it('should return one courier by ID', async () => {
    expect(await controller.findOne(1)).toEqual(mockCourier);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('should update a courier', async () => {
    const dto: UpdateCourierDto = { firstName: 'Carlos' };
    const result = await controller.update(1, dto);
    expect(result.firstName).toBe('Carlos');
    expect(service.update).toHaveBeenCalledWith(1, dto);
  });

  it('should remove a courier', async () => {
    expect(await controller.remove(1)).toEqual({ msg: 'Repartidor desactivado correctamente' });
    expect(service.remove).toHaveBeenCalledWith(1);
  });
});