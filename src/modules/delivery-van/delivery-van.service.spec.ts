import { Test, TestingModule } from '@nestjs/testing';
import { DeliveryVanService } from './delivery-van.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeliveryVan } from 'src/database/entities/delivery-van.entity';
import { Branch } from 'src/database/entities/branch.entity';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CreateDeliveryVanDto } from './dto/create-delivery-van.dto';
import { UpdateDeliveryVanDto } from './dto/update-delivery-van.dto';

describe('DeliveryVanService', () => {
  let service: DeliveryVanService;
  let vanRepo: jest.Mocked<Repository<DeliveryVan>>;
  let branchRepo: jest.Mocked<Repository<Branch>>;

  const mockVan = {
    van_id: 1,
    license_plate: 'ABC-1234',
    model: 'Ford Transit 2023',
    capacity: 1500,
    volumen_capacity: 12.5,
    isInUse: false,
    isActive: true,
    branch: { branch_id: 1, name: 'Sucursal Central' },
  } as DeliveryVan;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveryVanService,
        {
          provide: getRepositoryToken(DeliveryVan),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Branch),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DeliveryVanService>(DeliveryVanService);
    vanRepo = module.get(getRepositoryToken(DeliveryVan));
    branchRepo = module.get(getRepositoryToken(Branch));
  });

  describe('create()', () => {
    it('Debe crear una van si no existe placa duplicada y sucursal válida', async () => {
      const dto: CreateDeliveryVanDto = {
        license_plate: 'ABC-1234',
        model: 'Ford Transit 2023',
        capacity: 1500,
        volumen_capacity: 12.5,
        branch_id: 1,
      };

      vanRepo.findOne.mockResolvedValue(null);
      branchRepo.findOne.mockResolvedValue(mockVan.branch);
      vanRepo.create.mockReturnValue({ ...mockVan });
      vanRepo.save.mockResolvedValue(mockVan);

      const result = await service.create(dto);
      expect(result).toEqual(mockVan);
      expect(vanRepo.create).toHaveBeenCalledWith({
        ...dto,
        branch: mockVan.branch,
      });
    });

    it('Debe lanzar conflicto si ya existe una van activa con esa placa', async () => {
      vanRepo.findOne.mockResolvedValue(mockVan);

      await expect(service.create({ ...mockVan, branch_id: 1 }))
        .rejects
        .toThrow(ConflictException);
    });

    it('Debe lanzar error si la sucursal no existe o está inactiva', async () => {
      vanRepo.findOne.mockResolvedValue(null);
      branchRepo.findOne.mockResolvedValue(null);

      await expect(service.create({ ...mockVan, branch_id: 1 }))
        .rejects
        .toThrow(NotFoundException);
    });
  });

  describe('findAll()', () => {
    it('Debe retornar todas las vans activas', async () => {
      vanRepo.find.mockResolvedValue([mockVan]);

      const result = await service.findAll();
      expect(result).toEqual([mockVan]);
      expect(vanRepo.find).toHaveBeenCalledWith({
        where: { isActive: true },
        relations: ['branch'],
      });
    });
  });

  describe('findByBranch()', () => {
    it('Debe retornar vans de una sucursal activa', async () => {
      branchRepo.findOne.mockResolvedValue(mockVan.branch);
      vanRepo.find.mockResolvedValue([mockVan]);

      const result = await service.findByBranch(1);
      expect(result).toEqual([mockVan]);
    });

    it('Debe lanzar error si la sucursal no existe', async () => {
      branchRepo.findOne.mockResolvedValue(null);

      await expect(service.findByBranch(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne()', () => {
    it('Debe retornar una van activa por ID', async () => {
      vanRepo.findOne.mockResolvedValue(mockVan);
      const result = await service.findOne(1);
      expect(result).toEqual(mockVan);
    });

    it('Debe lanzar error si la van no existe', async () => {
      vanRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update()', () => {
    it('Debe actualizar una van si existe', async () => {
      const dto: UpdateDeliveryVanDto = {
        isInUse: true,
      };

      vanRepo.findOne.mockResolvedValue(mockVan);
      vanRepo.save.mockResolvedValue({ ...mockVan, isInUse: true });

      const result = await service.update(1, dto);
      expect(result).toEqual({ ...mockVan, isInUse: true });
    });

    it('Debe lanzar error si la van no existe', async () => {
      vanRepo.findOne.mockResolvedValue(null);
      await expect(service.update(1, {})).rejects.toThrow(NotFoundException);
    });

    it('Debe lanzar error si la nueva sucursal asignada no existe', async () => {
      vanRepo.findOne.mockResolvedValue(mockVan);
      branchRepo.findOne.mockResolvedValue(null);

      await expect(service.update(1, { branch_id: 99 }))
        .rejects
        .toThrow(NotFoundException);
    });
  });

  describe('remove()', () => {
    it('Debe eliminar (soft delete) una van', async () => {
      vanRepo.findOne.mockResolvedValue({ ...mockVan, isInUse: false });
      vanRepo.save.mockResolvedValue({ ...mockVan, isActive: false });

      const result = await service.remove(1);
      expect(result).toEqual({ msg: 'Van eliminada correctamente (soft delete)' });
    });

    it('Debe lanzar error si la van no existe', async () => {
      vanRepo.findOne.mockResolvedValue(null);
      await expect(service.remove(1)).rejects.toThrow(NotFoundException);
    });

    it('Debe lanzar error si la van está en uso', async () => {
      vanRepo.findOne.mockResolvedValue({ ...mockVan, isInUse: true });
      await expect(service.remove(1)).rejects.toThrow(ConflictException);
    });
  });
});
