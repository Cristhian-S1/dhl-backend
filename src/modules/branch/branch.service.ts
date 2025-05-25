import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Branch } from 'src/database/entities/branch.entity';
import { Repository } from 'typeorm';
import { Route } from 'src/database/entities/route.entity';
import { DeliveryVans } from 'src/database/entities/delivery-van.entity';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(Branch)
    private branchRepository: Repository<Branch>,
    @InjectRepository(Route)
    private routeRepo: Repository<Route>,
    @InjectRepository(DeliveryVans)
    private readonly deliveryVanRepository: Repository<DeliveryVans>,
  ) {}

  async create(createBranchDto: CreateBranchDto): Promise<Branch> {
    //validar hora
    if (createBranchDto.open_time >= createBranchDto.close_time) {
      throw new BadRequestException(
        'close_time must be greater than open_time',
      );
    }

    //verificar duplicados
    const branchExists = await this.branchRepository.findOne({
      where: {
        name: createBranchDto.name,
        address: createBranchDto.address,
        country: createBranchDto.country,
        isActive: true,
      },
    });

    if (branchExists) {
      throw new ConflictException(
        'There is already a branch with this name, address and country',
      );
    }

    const newBranch = this.branchRepository.create(createBranchDto);
    return await this.branchRepository.save(newBranch);
  }

  async findAll(): Promise<Branch[]> {
    return await this.branchRepository.find({
      where: { isActive: true },
    });
  }

  async findOne(id: number): Promise<Branch> {
    const branch = await this.branchRepository.findOne({
      where: { branches_id: id, isActive: true },
    });
    if (!branch) {
      throw new NotFoundException(`Active branch with ID ${id} not found`);
    }
    return branch;
  }

  async update(
    id: number,
    updateBranchDto: UpdateBranchDto,
  ): Promise<Branch | null> {
    const branch = await this.branchRepository.findOneBy({ branches_id: id });
    if (!branch || !branch.isActive) {
      throw new ForbiddenException(
        `Cannot update branch with ID ${id} because it is not active`,
      );
    }

    // Validación de horarios
    const open = updateBranchDto.open_time ?? branch.open_time;
    const close = updateBranchDto.close_time ?? branch.close_time;
    if (open >= close) {
      throw new BadRequestException(
        'close_time must be greater than open_time',
      );
    }

    // Verificación de duplicados (si hay cambios en nombre, dirección o país)
    if (
      updateBranchDto.name ||
      updateBranchDto.address ||
      updateBranchDto.country
    ) {
      const duplicate = await this.branchRepository.findOne({
        where: {
          name: updateBranchDto.name ?? branch.name,
          address: updateBranchDto.address ?? branch.address,
          country: updateBranchDto.country ?? branch.country,
          isActive: true,
        },
      });

      if (duplicate && duplicate.branches_id !== id) {
        throw new ConflictException(
          'There is already an active branch with this name, address and country',
        );
      }
    }

    await this.branchRepository.update(id, updateBranchDto);
    return this.branchRepository.findOneBy({ branches_id: id });
  }

  async remove(id: number): Promise<string> {
    const branch = await this.branchRepository.findOne({
      where: {
        branches_id: id,
        isActive: true,
      },
    });

    if (!branch) {
      throw new NotFoundException(
        `Branch with ID ${id} not found or is already inactive`,
      );
    }

    // Desactivamos la sucursal
    branch.isActive = false;
    await this.branchRepository.save(branch);

    // Desactivamos todas las rutas donde esta sucursal sea inicio o fin
    await this.routeRepo
      .createQueryBuilder()
      .update()
      .set({ isActive: false })
      .where('startBranch = :id OR endBranch = :id', { id })
      .andWhere('isActive = true')
      .execute();

    // Desvincular todas las vans asociadas a la sucursal eliminada
    await this.deliveryVanRepository.update(
        { branches_id: id },
        { branches_id: null },
    );

    return `Branch with ID ${id} has been successfully deactivated, along with its related active routes.`;
  }
}