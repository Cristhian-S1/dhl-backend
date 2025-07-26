import { Test, TestingModule } from '@nestjs/testing';
import { DeliveryVanController } from './delivery-van.controller';
import { DeliveryVanService } from './delivery-van.service';
import { CreateDeliveryVanDto } from './dto/create-delivery-van.dto';
import { UpdateDeliveryVanDto } from './dto/update-delivery-van.dto';

describe('DeliveryVanController', () => {
  let controller: DeliveryVanController;
  let service: DeliveryVanService;

  // Se crea un objeto de ejemplo que simula una van
  const mockVan = {
    van_id: 1,
    license_plate: 'ABC-1234',
    model: 'Ford Transit 2023',
    capacity: 1500,
    volumen_capacity: 12.5,
    isInUse: false,
    isActive: true,
    branch: { branch_id: 1, name: 'Sucursal Central' },
  };

  const mockService = {
    create: jest.fn().mockResolvedValue(mockVan),
    findAll: jest.fn().mockResolvedValue([mockVan]),
    findByBranch: jest.fn().mockResolvedValue([mockVan]),
    findOne: jest.fn().mockResolvedValue(mockVan),
    update: jest.fn().mockResolvedValue({ ...mockVan, isInUse: true }),
    remove: jest.fn().mockResolvedValue({ msg: 'Van eliminada correctamente (soft delete)' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveryVanController],
      providers: [
        {
          provide: DeliveryVanService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<DeliveryVanController>(DeliveryVanController);
    service = module.get<DeliveryVanService>(DeliveryVanService);
  });

  it('Debe estar definido el controlador', () => {
    expect(controller).toBeDefined();
  });

  describe('create()', () => {
    it('Debe crear una van correctamente', async () => {
      const dto: CreateDeliveryVanDto = {
        license_plate: 'ABC-1234',
        model: 'Ford Transit 2023',
        capacity: 1500,
        volumen_capacity: 12.5,
        branch_id: 1,
      };

      const result = await controller.create(dto);
      expect(result).toEqual(mockVan);
      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll()', () => {
    it('Debe retornar todas las vans activas', async () => {
      const result = await controller.findAll();
      expect(result).toEqual([mockVan]);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findByBranch()', () => {
    it('Debe retornar vans por ID de sucursal', async () => {
      const branch_id = 1;
      const result = await controller.findByBranch(branch_id);
      expect(result).toEqual([mockVan]);
      expect(service.findByBranch).toHaveBeenCalledWith(branch_id);
    });
  });

  describe('findOne()', () => {
    it('Debe retornar una van por su ID', async () => {
      const van_id = 1;
      const result = await controller.findOne(van_id);
      expect(result).toEqual(mockVan);
      expect(service.findOne).toHaveBeenCalledWith(van_id);
    });
  });

  describe('update()', () => {
    it('Debe actualizar una van existente', async () => {
      const dto: UpdateDeliveryVanDto = {
        isInUse: true,
      };
      const result = await controller.update(1, dto);
      expect(result).toEqual({ ...mockVan, isInUse: true });
      expect(service.update).toHaveBeenCalledWith(1, dto);
    });
  });

  describe('remove()', () => {
    it('Debe eliminar (desactivar) una van', async () => {
      const result = await controller.remove(1);
      expect(result).toEqual({ msg: 'Van eliminada correctamente (soft delete)' });
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
