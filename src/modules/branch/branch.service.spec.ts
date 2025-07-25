import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, UpdateResult } from 'typeorm';
import { BranchService } from './branch.service';
import { Branch } from 'src/database/entities/branch.entity';
import { Route } from 'src/database/entities/route.entity';
import { ListAssignment } from 'src/database/entities/list-assignment.entity';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ListAssignmentService } from '../list-assignment/list-assignment.service';

describe('BranchService', () => {
  let service: BranchService;
  let branchRepo: Repository<Branch>;
  let routeRepo: Repository<Route>;
  let assignmentRepo: Repository<ListAssignment>;
  let listAssignmentService: ListAssignmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BranchService,
        {
          provide: getRepositoryToken(Branch),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(Route),
          useClass: Repository,
        },
        {
          provide: getRepositoryToken(ListAssignment),
          useClass: Repository,
        },
        {
          provide: ListAssignmentService,
          useValue: {
            deleteAssignment: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<BranchService>(BranchService);
    branchRepo = module.get<Repository<Branch>>(getRepositoryToken(Branch));
    routeRepo = module.get<Repository<Route>>(getRepositoryToken(Route));
    assignmentRepo = module.get<Repository<ListAssignment>>(
      getRepositoryToken(ListAssignment),
    );
    listAssignmentService = module.get<ListAssignmentService>(
      ListAssignmentService,
    );
  });

  describe('create', () => {
    it('debería crear una sucursal exitosamente', async () => {
      const dto: CreateBranchDto = {
        name: 'Sucursal Test',
        address: 'Calle 123',
        country: 'Ecuador',
        open_time: '08:00',
        close_time: '18:00',
      };
      const branch = { branch_id: 1, ...dto, isActive: true } as Branch;

      jest.spyOn(branchRepo, 'findOne').mockResolvedValue(null);
      jest.spyOn(branchRepo, 'create').mockReturnValue(branch);
      jest.spyOn(branchRepo, 'save').mockResolvedValue(branch);

      const result = await service.create(dto);
      expect(result).toEqual(branch);
    });

    it('debería lanzar error si open_time >= close_time', async () => {
      const dto: CreateBranchDto = {
        name: 'Sucursal Test',
        address: 'Calle 123',
        country: 'Ecuador',
        open_time: '18:00',
        close_time: '08:00',
      };

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('debería lanzar error si la sucursal ya existe', async () => {
      const dto: CreateBranchDto = {
        name: 'Sucursal Test',
        address: 'Calle 123',
        country: 'Ecuador',
        open_time: '08:00',
        close_time: '18:00',
      };
      const existingBranch = { branch_id: 1, ...dto } as Branch;

      jest.spyOn(branchRepo, 'findOne').mockResolvedValue(existingBranch);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('debería retornar todas las sucursales activas', async () => {
      const branches = [
        { branch_id: 1, name: 'Sucursal 1', isActive: true },
        { branch_id: 2, name: 'Sucursal 2', isActive: true },
      ] as Branch[];

      jest.spyOn(branchRepo, 'find').mockResolvedValue(branches);

      const result = await service.findAll();
      expect(result).toEqual(branches);
    });
  });

  describe('findOne', () => {
    it('debería retornar una sucursal por ID', async () => {
      const branch = {
        branch_id: 1,
        name: 'Sucursal Test',
        isActive: true,
      } as Branch;

      jest.spyOn(branchRepo, 'findOne').mockResolvedValue(branch);

      const result = await service.findOne(1);
      expect(result).toEqual(branch);
    });

    it('debería lanzar error si la sucursal no existe', async () => {
      jest.spyOn(branchRepo, 'findOne').mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('debería actualizar una sucursal', async () => {
      const branch = {
        branch_id: 1,
        name: 'Original',
        address: 'Original',
        open_time: '08:00',
        close_time: '18:00',
        isActive: true,
      } as Branch;

      const updateDto: UpdateBranchDto = { name: 'Actualizado' };
      const updatedBranch = { ...branch, ...updateDto } as Branch;

      jest.spyOn(branchRepo, 'findOneBy').mockResolvedValue(branch);
      jest.spyOn(branchRepo, 'findOne').mockResolvedValue(null);
      jest.spyOn(branchRepo, 'save').mockResolvedValue(updatedBranch);

      const result = await service.update(1, updateDto);
      expect(result.name).toBe('Actualizado');
    });

    it('debería lanzar error si open_time >= close_time', async () => {
      const branch = {
        branch_id: 1,
        open_time: '08:00',
        close_time: '18:00',
        isActive: true,
      } as Branch;

      const updateDto: UpdateBranchDto = {
        open_time: '19:00',
        close_time: '18:00',
      };

      jest.spyOn(branchRepo, 'findOneBy').mockResolvedValue(branch);

      await expect(service.update(1, updateDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('remove', () => {
    it('debería desactivar la sucursal y sus dependencias', async () => {
      const branch = { branch_id: 1, isActive: true } as Branch;
      const assignments = [
        { assignment_id: 1, status: 'pending' },
      ] as ListAssignment[];

      // Mock the query builder methods
      const mockQueryBuilder = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(), // Add this line
        execute: jest.fn().mockResolvedValue({ affected: 1 }),
      };

      jest.spyOn(branchRepo, 'findOne').mockResolvedValue(branch);
      jest.spyOn(assignmentRepo, 'find').mockResolvedValue(assignments);
      jest
        .spyOn(routeRepo, 'createQueryBuilder')
        .mockReturnValue(mockQueryBuilder as any);
      jest
        .spyOn(listAssignmentService, 'deleteAssignment')
        .mockResolvedValue({ msg: 'Eliminado correctamente' });
      jest
        .spyOn(branchRepo, 'save')
        .mockResolvedValue({ ...branch, isActive: false });

      const result = await service.remove(1);
      expect(result.msg).toContain('desactivada');
      expect(listAssignmentService.deleteAssignment).toHaveBeenCalledWith(1);

      // Verify query builder was called correctly
      expect(routeRepo.createQueryBuilder).toHaveBeenCalled();
      expect(mockQueryBuilder.update).toHaveBeenCalled();
      expect(mockQueryBuilder.set).toHaveBeenCalledWith({ isActive: false });
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'origin_id = :id OR destination_id = :id',
        { id: 1 },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('isActive = true');
      expect(mockQueryBuilder.execute).toHaveBeenCalled();
    });
  });
});
