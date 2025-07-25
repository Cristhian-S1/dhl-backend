import { Test, TestingModule } from '@nestjs/testing';
import { BranchController } from './branch.controller';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { Branch } from '../../database/entities/branch.entity';
import { HttpStatus } from '@nestjs/common';

describe('BranchController', () => {
  let controller: BranchController;
  let service: BranchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BranchController],
      providers: [
        {
          provide: BranchService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<BranchController>(BranchController);
    service = module.get<BranchService>(BranchService);
  });

  describe('create', () => {
    it('debería crear una sucursal', async () => {
      const dto: CreateBranchDto = {
        name: 'Sucursal Test',
        address: 'Calle 123',
        country: 'Ecuador',
        open_time: '08:00',
        close_time: '18:00',
      };
      const result = { branch_id: 1, ...dto, isActive: true } as Branch;

      jest.spyOn(service, 'create').mockResolvedValue(result);

      expect(await controller.create(dto)).toBe(result);
    });
  });

  describe('findAll', () => {
    it('debería retornar sucursales activas', async () => {
      const result = [
        { branch_id: 1, name: 'Sucursal Test', isActive: true },
      ] as Branch[];
      jest.spyOn(service, 'findAll').mockResolvedValue(result);

      expect(await controller.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('debería retornar una sucursal por ID', async () => {
      const result = { branch_id: 1, name: 'Sucursal Test' } as Branch;
      jest.spyOn(service, 'findOne').mockResolvedValue(result);

      expect(await controller.findOne('1' as any)).toBe(result);
    });
  });

  describe('update', () => {
    it('debería actualizar una sucursal', async () => {
      const updateDto: UpdateBranchDto = { name: 'Actualizado' };
      const result = { branch_id: 1, name: 'Actualizado' } as Branch;

      jest.spyOn(service, 'update').mockResolvedValue(result);

      expect(await controller.update('1' as any, updateDto)).toBe(result);
    });
  });

  describe('remove', () => {
    it('debería desactivar la sucursal', async () => {
      const msg = { msg: 'Sucursal 1 desactivada.' };
      jest.spyOn(service, 'remove').mockResolvedValue(msg);

      const response = await controller.remove('1' as any);
      expect(response).toEqual({ msg: 'Sucursal 1 desactivada.' });
    });
  });
});
